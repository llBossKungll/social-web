import { Router } from 'express';
import { getRooms, getMessages, getOrCreatePrivateRoom, acceptChatRequest, hideRoom } from '../controllers/chatController';
import { uploadPost } from '../config/multerConfig'; // We can reuse post storage or create separate

const router = Router();

router.get('/rooms', getRooms);
router.get('/messages/:roomId', getMessages);
router.post('/private-room', getOrCreatePrivateRoom);
router.put('/rooms/:roomId/accept', acceptChatRequest);
router.delete('/rooms/:roomId/hide', hideRoom);

// Upload Chat Media
router.post('/upload-media', uploadPost.single('media'), (req: any, res: any) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const mediaUrl = `/uploads/postImage/${req.file.filename}`;
    const mediaType = req.file.mimetype.startsWith('image/') ? 'image' : 'file';
    res.json({ mediaUrl, mediaType });
});

export default router;

