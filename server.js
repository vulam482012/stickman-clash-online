'use strict';

const path = require('path');
const http = require('http');
const express = require('express');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*' },
    pingInterval: 10000,
    pingTimeout: 5000
});

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(express.static(PUBLIC_DIR));

app.get('/health', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({ ok: true, rooms: rooms.size, queue: quickQueue.length, uptime: Math.round(process.uptime()) });
});

app.get('*', (_req, res) => {
    res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

// ============================================================
// QUẢN LÝ PHÒNG ĐẤU & HÀNG ĐỢI GHÉP TRẬN NHANH
// ============================================================
const rooms = new Map();
const socketRoom = new Map();
const quickQueue = [];

function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return rooms.has(code) ? generateRoomCode() : code;
}

function removeFromQueue(socketId) {
    const idx = quickQueue.indexOf(socketId);
    if (idx !== -1) quickQueue.splice(idx, 1);
}

function leaveCurrentRoom(socket, notifyOpponent = true) {
    removeFromQueue(socket.id);
    const code = socketRoom.get(socket.id);
    if (!code) return;

    socketRoom.delete(socket.id);
    socket.leave(code);

    const room = rooms.get(code);
    if (!room) return;

    const isP1 = room.p1 === socket.id;
    const otherId = isP1 ? room.p2 : room.p1;

    if (isP1) room.p1 = null;
    else room.p2 = null;

    room.p1Ready = false;
    room.p2Ready = false;
    room.p1Rematch = false;
    room.p2Rematch = false;
    room.inMatch = false;

    if (otherId && notifyOpponent) {
        io.to(otherId).emit('opponent_left', {
            message: 'Đối thủ đã thoát khỏi phòng!'
        });
    }

    if (!room.p1 && !room.p2) {
        rooms.delete(code);
    } else if (isP1 && room.p2) {
        // Nếu chủ phòng (P1) thoát, đôn P2 lên làm chủ phòng mới để có thể mời lại hoặc rời đi
        room.p1 = room.p2;
        room.p2 = null;
        room.p1Char = room.p2Char;
        io.to(room.p1).emit('promoted_to_host', getLobbyPayload(room, 'p1'));
    } else {
        emitLobbyState(room);
    }
}

function getLobbyPayload(room, role) {
    return {
        roomCode: room.code,
        role,
        mode: room.mode || 'battle',
        trainingConfig: room.trainingConfig || { noCooldown: false, infiniteEnergy: false, autoHeal: true },
        p1Char: room.p1Char,
        p2Char: room.p2Char,
        p1Ready: room.p1Ready,
        p2Ready: room.p2Ready,
        p1Cosmetic: room.p1Cosmetic || null,
        p2Cosmetic: room.p2Cosmetic || null,
        chaosEnabled: Boolean(room.chaosEnabled),
        opponentConnected: Boolean(room.p1 && room.p2)
    };
}

function emitLobbyState(room) {
    if (room.p1) {
        io.to(room.p1).emit('lobby_state', getLobbyPayload(room, 'p1'));
    }
    if (room.p2) {
        io.to(room.p2).emit('lobby_state', getLobbyPayload(room, 'p2'));
    }
}

io.on('connection', (socket) => {
    // Đo ping thời gian thực (ms)
    socket.on('ping_check', (clientTs, cb) => {
        if (typeof cb === 'function') cb(clientTs);
    });

    // Tạo phòng mới (hỗ trợ cả battle và training)
    socket.on('create_room', (payload) => {
        leaveCurrentRoom(socket);
        const code = generateRoomCode();
        const mode = (payload && payload.mode === 'training') ? 'training' : 'battle';
        const room = {
            code,
            mode,
            trainingConfig: { noCooldown: false, infiniteEnergy: false, autoHeal: true },
            p1: socket.id,
            p2: null,
            p1Char: 0,
            p2Char: 1,
            p1Ready: false,
            p2Ready: false,
            p1Rematch: false,
            p2Rematch: false,
            chaosEnabled: false,
            inMatch: false
        };
        rooms.set(code, room);
        socketRoom.set(socket.id, code);
        socket.join(code);
        socket.emit('room_joined', getLobbyPayload(room, 'p1'));
    });

    // Vào phòng bằng mã
    socket.on('join_room', (payload) => {
        const rawCode = payload && typeof payload.roomCode === 'string' ? payload.roomCode : '';
        const code = rawCode.trim().toUpperCase();
        if (!code || code.length !== 5) {
            socket.emit('room_error', { message: 'Mã phòng phải gồm đúng 5 ký tự!' });
            return;
        }

        const room = rooms.get(code);
        if (!room) {
            socket.emit('room_error', { message: `Không tìm thấy phòng "${code}".` });
            return;
        }
        if (room.p1 === socket.id || room.p2 === socket.id) {
            return;
        }
        if (room.p1 && room.p2) {
            socket.emit('room_error', { message: `Phòng "${code}" đã đủ 2 người chơi!` });
            return;
        }

        leaveCurrentRoom(socket);
        if (!room.p1) {
            room.p1 = socket.id;
            socketRoom.set(socket.id, code);
            socket.join(code);
            socket.emit('room_joined', getLobbyPayload(room, 'p1'));
        } else {
            room.p2 = socket.id;
            room.p1Ready = false;
            room.p2Ready = false;
            socketRoom.set(socket.id, code);
            socket.join(code);
            socket.emit('room_joined', getLobbyPayload(room, 'p2'));
            io.to(room.p1).emit('opponent_joined', getLobbyPayload(room, 'p1'));
        }
        emitLobbyState(room);
    });

    // Ghép trận nhanh (Quick Match)
    socket.on('quick_match', () => {
        leaveCurrentRoom(socket);

        // Lọc bỏ socket đã ngắt kết nối khỏi hàng đợi
        while (quickQueue.length > 0) {
            const waitingId = quickQueue.shift();
            const waitingSocket = io.sockets.sockets.get(waitingId);
            if (waitingSocket && waitingId !== socket.id) {
                const code = generateRoomCode();
                const room = {
                    code,
                    mode: 'battle',
                    trainingConfig: { noCooldown: false, infiniteEnergy: false, autoHeal: true },
                    p1: waitingId,
                    p2: socket.id,
                    p1Char: 0,
                    p2Char: 1,
                    p1Ready: false,
                    p2Ready: false,
                    p1Rematch: false,
                    p2Rematch: false,
                    inMatch: false
                };
                rooms.set(code, room);
                socketRoom.set(waitingId, code);
                socketRoom.set(socket.id, code);
                waitingSocket.join(code);
                socket.join(code);

                waitingSocket.emit('room_joined', getLobbyPayload(room, 'p1'));
                socket.emit('room_joined', getLobbyPayload(room, 'p2'));
                emitLobbyState(room);
                return;
            }
        }

        quickQueue.push(socket.id);
        socket.emit('quick_searching', { timeoutMs: 9000 });
    });

    socket.on('cancel_quick', () => {
        removeFromQueue(socket.id);
    });

    socket.on('update_cosmetic', (payload) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || !payload || typeof payload !== 'object') return;
        const clean = {
            name: typeof payload.name === 'string' ? payload.name.slice(0, 18) : null,
            title: typeof payload.title === 'string' ? payload.title.slice(0, 24) : null,
            skin: payload.skin && typeof payload.skin === 'object' ? payload.skin : null,
            trail: payload.trail && typeof payload.trail === 'object' ? payload.trail : null
        };
        if (room.p1 === socket.id) room.p1Cosmetic = clean;
        else if (room.p2 === socket.id) room.p2Cosmetic = clean;
        emitLobbyState(room);
    });

    socket.on('leave_room', () => {
        leaveCurrentRoom(socket);
    });

    // Chọn tướng real-time trong phòng
    socket.on('select_char', (payload) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || room.inMatch) return;

        const charIdx = Number(payload && payload.charIdx);
        if (!Number.isInteger(charIdx) || charIdx < 0 || charIdx > 9) return;

        if (room.p1 === socket.id) {
            room.p1Char = charIdx;
            room.p1Ready = false;
        } else if (room.p2 === socket.id) {
            room.p2Char = charIdx;
            room.p2Ready = false;
        }
        emitLobbyState(room);
    });

    // Sẵn sàng chiến đấu
    socket.on('toggle_ready', (payload) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || room.inMatch) return;

        const ready = Boolean(payload && payload.ready);
        if (room.p1 === socket.id) room.p1Ready = ready;
        else if (room.p2 === socket.id) room.p2Ready = ready;

        emitLobbyState(room);

        if (room.p1 && room.p2 && room.p1Ready && room.p2Ready) {
            room.inMatch = true;
            room.p1Rematch = false;
            room.p2Rematch = false;
            io.to(room.code).emit('match_start', {
                mode: room.mode || 'battle',
                trainingConfig: room.trainingConfig || { noCooldown: false, infiniteEnergy: false, autoHeal: true },
                p1Char: room.p1Char,
                p2Char: room.p2Char,
                p1Cosmetic: room.p1Cosmetic || null,
                p2Cosmetic: room.p2Cosmetic || null,
                chaosEnabled: Boolean(room.chaosEnabled)
            });
        }
    });

    // Bật/tắt Chaos Mode trong phòng Online
    socket.on('set_chaos_mode', (payload) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || room.p1 !== socket.id || room.inMatch) return;
        room.chaosEnabled = Boolean(payload && payload.enabled);
        emitLobbyState(room);
    });

    // Chuyển chế độ phòng (Đấu thường <-> Luyện Tập Online)
    socket.on('set_room_mode', (payload) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || room.p1 !== socket.id || room.inMatch) return;
        room.mode = (payload && payload.mode === 'training') ? 'training' : 'battle';
        room.p1Ready = false;
        room.p2Ready = false;
        emitLobbyState(room);
    });

    // Đồng bộ cấu hình & đổi tướng trực tiếp trong Luyện Tập Online
    socket.on('training_update_config', (cfg) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || room.mode !== 'training') return;
        room.trainingConfig = {
            noCooldown: Boolean(cfg && cfg.noCooldown),
            infiniteEnergy: Boolean(cfg && cfg.infiniteEnergy),
            autoHeal: cfg && cfg.autoHeal !== undefined ? Boolean(cfg.autoHeal) : true
        };
        io.to(room.code).emit('training_config_synced', room.trainingConfig);
    });

    socket.on('training_swap_char', (payload) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || room.mode !== 'training') return;
        const charIdx = Number(payload && payload.charIdx);
        if (!Number.isInteger(charIdx) || charIdx < 0 || charIdx > 9) return;
        const target = (payload && (payload.target === 'p1' || payload.target === 'p2'))
            ? payload.target
            : (room.p1 === socket.id ? 'p1' : 'p2');
        if (target === 'p1') room.p1Char = charIdx;
        else room.p2Char = charIdx;
        io.to(room.code).emit('training_char_swapped', {
            p1Char: room.p1Char,
            p2Char: room.p2Char
        });
    });

    socket.on('training_reset', () => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || room.mode !== 'training') return;
        io.to(room.code).emit('training_reset_synced');
    });

    // Chuyển tiếp input chuẩn hóa của P2 lên Host (P1)
    socket.on('p2_input', (inputState) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || !room.p1 || room.p2 !== socket.id || !inputState || typeof inputState !== 'object') return;
        io.to(room.p1).emit('p2_input', {
            left: Boolean(inputState.left),
            right: Boolean(inputState.right),
            jump: Boolean(inputState.jump),
            block: Boolean(inputState.block),
            attack: Boolean(inputState.attack),
            dash: inputState.dash === -1 || inputState.dash === 1 || inputState.dash === true ? inputState.dash : null,
            skill1: Boolean(inputState.skill1),
            skill2: Boolean(inputState.skill2),
            ult: Boolean(inputState.ult)
        });
    });

    // Chuyển tiếp snapshot trạng thái từ Host (P1) xuống P2
    socket.on('host_state', (snapshot) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || !room.p2 || room.p1 !== socket.id) return;
        io.to(room.p2).emit('host_state', snapshot);
    });

    // Chuyển tiếp sự kiện tức thời (âm thanh, hiệu ứng va chạm, thông báo) từ Host xuống P2
    socket.on('host_event', (evt) => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || !room.p2 || room.p1 !== socket.id) return;
        io.to(room.p2).emit('host_event', evt);
    });

    // Yêu cầu Đấu Lại 2 chiều sau khi kết thúc trận
    socket.on('request_rematch', () => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room || !room.p1 || !room.p2) return;

        if (room.p1 === socket.id) room.p1Rematch = true;
        else if (room.p2 === socket.id) room.p2Rematch = true;

        io.to(room.code).emit('rematch_state', {
            p1Rematch: room.p1Rematch,
            p2Rematch: room.p2Rematch
        });

        if (room.p1Rematch && room.p2Rematch) {
            room.inMatch = true;
            room.p1Rematch = false;
            room.p2Rematch = false;
            io.to(room.code).emit('match_start', {
                mode: room.mode || 'battle',
                trainingConfig: room.trainingConfig || { noCooldown: false, infiniteEnergy: false, autoHeal: true },
                p1Char: room.p1Char,
                p2Char: room.p2Char,
                p1Cosmetic: room.p1Cosmetic || null,
                p2Cosmetic: room.p2Cosmetic || null,
                chaosEnabled: Boolean(room.chaosEnabled)
            });
        }
    });

    // Quay về phòng chọn tướng sau trận
    socket.on('return_lobby', () => {
        const code = socketRoom.get(socket.id);
        const room = code ? rooms.get(code) : null;
        if (!room) return;
        room.inMatch = false;
        room.p1Ready = false;
        room.p2Ready = false;
        room.p1Rematch = false;
        room.p2Rematch = false;
        emitLobbyState(room);
    });

    socket.on('disconnect', () => {
        leaveCurrentRoom(socket);
    });
});

server.listen(PORT, () => {
    console.log(`Stickman Clash Online server listening on http://localhost:${PORT}`);
});
