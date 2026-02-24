import { Server as SocketIOServer } from 'socket.io';

let io;

export const initializeSoceketConnection = (server) => {
    io = new SocketIOServer(server, {
        cors: {
            origin: '*',
        },
    });

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        // Handle joining project-specific rooms
        socket.on('joinProject', (projectId) => {
            if (!projectId) return;

            const roomName = `project:${projectId}`;
            socket.join(roomName);
            console.log(`Socket ${socket.id} joined room ${roomName}`);
        });

        // Handle leaving project-specific rooms
        socket.on('leaveProject', (projectId) => {
            if (!projectId) return;

            const roomName = `project:${projectId}`;
            socket.leave(roomName);
            console.log(`Socket ${socket.id} left room ${roomName}`);
        });

        socket.on('disconnect', () => {
            console.log('Client disconnected');
        });

        socket.on('error', (error) => {
            console.error('Socket error:', error);
        });
    });
};

// Send progress updates for file uploads
export const sendS3Progress = (progress) => {
    if (io) {
        io.emit('s3Progress', progress);
    } else {
        console.error('Socket.IO is not initialized');
    }
};

export const emitProjectMessage = (projectId, messageData) => {
    if (!io) {
        console.error('Socket.IO is not initialized');
        return;
    }

    const roomName = `project:${projectId}`;
    io.to(roomName).emit('newProjectMessage', messageData);

    // Also emit to general project updates channel for broader notifications
    io.emit('projectUpdate', {
        type: 'newMessage',
        projectId,
        message: messageData
    });
};


export const emitProjectEditedMessage = (projectId, messageData) => {
    if (!io) {
        console.error('Socket.IO is not initialized');
        return;
    }

    const roomName = `project:${projectId}`;
    io.to(roomName).emit('updateProjectMessage', messageData);

    // Also emit to general project updates channel for broader notifications
    io.emit('projectUpdate', {
        type: 'updateMessage',
        projectId,
        message: messageData
    });
};








