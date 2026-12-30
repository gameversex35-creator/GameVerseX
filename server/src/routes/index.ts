import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import usersRoutes from './users.routes.js';
import gamesRoutes from './games.routes.js';
import guidesRoutes from './guides.routes.js';
import pluginsRoutes from './plugins.routes.js';
import discoveryRoutes from './discovery.routes.js';
import marketplaceRoutes from './marketplace.routes.js';

const apiRouter = Router();

apiRouter.use('/admin', adminRoutes);
apiRouter.use('/auth', authRoutes);
apiRouter.use('/health', healthRoutes);
apiRouter.use('/users', usersRoutes);
apiRouter.use('/games', gamesRoutes);
apiRouter.use('/guides', guidesRoutes);
apiRouter.use('/plugins', pluginsRoutes);
apiRouter.use('/discovery', discoveryRoutes);
apiRouter.use('/marketplace', marketplaceRoutes);

export default apiRouter;
