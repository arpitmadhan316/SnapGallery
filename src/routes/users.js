import { Router } from 'express';
import { toggleFollow, getUser, searchUsers } from '../controllers/userController.js';
import auth from '../middleware/auth.js';

const router = Router();

router.use(auth);

router.get('/search', searchUsers);
router.get('/:id', getUser);
router.put('/:id/follow', toggleFollow);

export default router;
