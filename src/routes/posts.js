import { Router } from 'express';
import multer from 'multer';
import { createPost, getFeed, getUserPosts, deletePost, toggleLike } from '../controllers/postController.js';
import auth from '../middleware/auth.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.use(auth);

router.get('/feed', getFeed);
router.post('/', upload.single('image'), createPost);
router.get('/user/:userId', getUserPosts);
router.delete('/:id', deletePost);
router.put('/:id/like', toggleLike);

export default router;
