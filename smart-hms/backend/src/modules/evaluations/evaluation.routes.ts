import { Router } from 'express';
import {
  createReview, listReviews, getReview, updateReview, deleteReview,
  createPeerReview, listPeerReviews,
  getPerformance, recalculate, getSummary,
} from './evaluation.controller';
import { authenticate } from '../../middleware/auth';
import { authorize } from '../../middleware/roles';
import { PERMISSIONS } from '../../config/permissions';

const router = Router();

router.use(authenticate);

// Patient reviews
router.post('/reviews', authorize(...PERMISSIONS.evaluations.reviewsCreate), createReview);
router.get('/reviews', authorize(...PERMISSIONS.evaluations.reviewsRead), listReviews);
router.get('/reviews/:id', authorize(...PERMISSIONS.evaluations.reviewsRead), getReview);
router.put('/reviews/:id', authorize(...PERMISSIONS.evaluations.reviewsUpdate), updateReview);
router.delete('/reviews/:id', authorize(...PERMISSIONS.evaluations.reviewsDelete), deleteReview);

// Peer reviews
router.post('/peer-reviews', authorize(...PERMISSIONS.evaluations.peerReviewsCreate), createPeerReview);
router.get('/peer-reviews', authorize(...PERMISSIONS.evaluations.peerReviewsRead), listPeerReviews);

// Performance metrics
router.get('/performance/:doctorId', authorize(...PERMISSIONS.evaluations.performanceRead), getPerformance);
router.post('/performance/:doctorId/recalculate', authorize(...PERMISSIONS.evaluations.performanceRecalculate), recalculate);
router.get('/summary/:doctorId', authorize(...PERMISSIONS.evaluations.summaryRead), getSummary);

export default router;
