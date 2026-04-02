import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler';

// Route imports
import authRoutes from './modules/auth/auth.routes';
import patientRoutes from './modules/patients/patient.routes';
import doctorRoutes from './modules/doctors/doctor.routes';
import appointmentRoutes from './modules/appointments/appointment.routes';
import reportRoutes from './modules/reports/report.routes';
import analyticsRoutes from './modules/analytics/analytics.routes';
import evaluationRoutes from './modules/evaluations/evaluation.routes';
import inventoryRoutes from './modules/inventory/inventory.routes';
import financeRoutes from './modules/finance/finance.routes';
import notificationRoutes from './modules/notifications/notification.routes';
import advancedAnalyticsRoutes from './modules/advanced-analytics/advanced-analytics.routes';
import medicationRoutes from './modules/medications/medication.routes';
import employeeRoutes from './modules/employees/employee.routes';
import securityRoutes from './modules/security/security.routes';
import communicationRoutes from './modules/communications/communication.routes';
import integrationRoutes from './modules/integrations/integration.routes';
import userRoutes from './modules/users/user.routes';
import datasetAnalyticsRoutes from './modules/dataset-analytics/dataset-analytics.routes';
import prescriptionRoutes from './modules/prescriptions/prescription.routes';
import internalMessageRoutes from './modules/internal-messages/internal-message.routes';
import roomRoutes from './modules/rooms/room.routes'; // Room Management (Module 11)
import pharmacyRoutes from './modules/pharmacy/pharmacy.routes'; // Pharmacy Management (Module 12)
import { getByPatient as getPatientPrescriptions } from './modules/prescriptions/prescription.routes';
import { authenticate } from './middleware/auth';
import { authorize } from './middleware/roles';

const app = express();

// Global middleware
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/advanced-analytics', advancedAnalyticsRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/communications', communicationRoutes);
app.use('/api/integrations', integrationRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dataset-analytics', datasetAnalyticsRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/internal-messages', internalMessageRoutes);
app.use('/api/rooms', roomRoutes); // Room Management (Module 11)
app.use('/api/pharmacy', pharmacyRoutes); // Pharmacy Management (Module 12)

// Patient prescriptions endpoint
app.get('/api/patients/:id/prescriptions', authenticate, authorize('ADMIN', 'DOCTOR', 'RECEPTIONIST'), getPatientPrescriptions);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler (must be last)
app.use(errorHandler);

export default app;
