const { User, ServiceRequest, Message, Service, LoginLog } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

exports.getStatsData = async (req, res) => {
    try {
        const dailyConnectionsRaw = await sequelize.query(
            `SELECT date(l."loginAt") as date, COUNT(l.id) as count 
             FROM "LoginLogs" l 
             JOIN "Users" u ON l."UserId" = u.id 
             WHERE u.role != 'admin' 
             GROUP BY date(l."loginAt") 
             ORDER BY date(l."loginAt") DESC 
             LIMIT 30`,
            { type: sequelize.QueryTypes.SELECT }
        );
        const dailyConnections = dailyConnectionsRaw.map(d => ({
            date: d.date,
            count: parseInt(d.count, 10) || 0
        }));

        const dailySignupsRaw = await sequelize.query(
            `SELECT date("createdAt") as date, COUNT(id) as count 
             FROM "Users" 
             WHERE role != 'admin' 
             GROUP BY date("createdAt") 
             ORDER BY date("createdAt") DESC 
             LIMIT 30`,
            { type: sequelize.QueryTypes.SELECT }
        );
        const dailySignups = dailySignupsRaw.map(d => ({
            date: d.date,
            count: parseInt(d.count, 10) || 0
        }));


        // 2. Top Categories (Services & Requests)
        const servicesByCategory = await Service.findAll({
            attributes: ['category', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
            group: ['category'],
            order: [[sequelize.literal('count'), 'DESC']],
            limit: 5
        });

        const requestsByCategory = await ServiceRequest.findAll({
            attributes: ['category', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
            group: ['category'],
            order: [[sequelize.literal('count'), 'DESC']],
            limit: 5
        });

        // 3. User Performance - Service Providers (Services Offered & Realized)
        // We need to count 'Services' offered by provider
        // And 'ServiceRequests' where providerId is them and status is completed (or just assigned if that's the metric)
        // The user asked for "nombre de prestation réalisée par prestataire".
        const providers = await User.findAll({
            where: { role: 'provider' },
            attributes: ['id', 'name'],
            include: [
                {
                    model: Service,
                    as: 'offeredServices',
                    attributes: ['id']
                },
                {
                    model: ServiceRequest,
                    as: 'performedRequests',
                    attributes: ['id', 'status'],
                    // where: { status: 'completed' } // Optional: filter by completed only? User said "réalisée". Let's stick to assigned/performed for now or just count all linked.
                }
            ]
        });

        const providerStats = providers.map(p => ({
            id: p.id,
            name: p.name,
            offered: p.offeredServices.length,
            realized: p.performedRequests.length // Counts requests assigned to them
        }));

        // 4. User Performance - Clients (Requests Posted & Received)
        // "nombre de service reçu par client" -> Interpreted as requests that were completed/performed for them
        const clients = await User.findAll({
            where: { role: 'client' },
            attributes: ['id', 'name'],
            include: [
                {
                    model: ServiceRequest,
                    as: 'requestedServices',
                    attributes: ['id', 'status', 'providerId']
                }
            ]
        });

        const clientStats = clients.map(c => ({
            id: c.id,
            name: c.name,
            posted: c.requestedServices.length,
            received: c.requestedServices.filter(r => r.providerId !== null).length // Count requests that have a provider assigned
        }));

        // Global Counts
        const totalProviders = await User.count({ where: { role: 'provider' } });
        const totalClients = await User.count({ where: { role: 'client' } });
        const totalServicesPosted = await ServiceRequest.count(); // "Service postés" usually refers to Requests in this context (Client posts request)?
        // Wait, "Service postés" (Requests) vs "Prestation proposées" (Services offered by provider).
        const totalOfferedServices = await Service.count();

        res.json({
            dailyConnections,
            dailySignups,
            topCategories: {
                services: servicesByCategory,
                requests: requestsByCategory
            },
            providerStats,
            clientStats,
            counts: {
                providers: totalProviders,
                clients: totalClients,
                requestsPosted: totalServicesPosted,
                servicesOffered: totalOfferedServices
            }
        });

    } catch (error) {
        console.error('Error fetching advanced stats:', error);
        res.status(500).json({ message: 'Error fetching stats' });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        const usersCount = await User.count();
        // Assuming all requests are active for now since we don't have a status column yet
        const requestsCount = await ServiceRequest.count();
        const messagesCount = await Message.count();

        res.status(200).json({
            users: usersCount,
            requests: requestsCount,
            messages: messagesCount
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Error fetching stats' });
    }
};

exports.getRecentActivity = async (req, res) => {
    try {
        // Fetch recent 5 users
        const newUsers = await User.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'name', 'email', 'role', 'createdAt']
        });

        // Fetch recent 5 requests
        const newRequests = await ServiceRequest.findAll({
            limit: 5,
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'title', 'category', 'budget', 'createdAt']
        });

        // Combine and sort (simplified: just returning separate lists for the UI to handle)
        res.status(200).json({
            recentUsers: newUsers,
            recentRequests: newRequests
        });
    } catch (error) {
        console.error('Error fetching recent activity:', error);
        res.status(500).json({ message: 'Error fetching activity' });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            order: [['createdAt', 'DESC']],
            attributes: ['id', 'name', 'email', 'role', 'createdAt']
        });
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching all users:', error);
        res.status(500).json({ message: 'Error fetching users' });
    }
};

exports.getAllRequests = async (req, res) => {
    try {
        const requests = await ServiceRequest.findAll({
            order: [['createdAt', 'DESC']],
        });
        res.status(200).json(requests);
    } catch (error) {
        console.error('Error fetching all requests:', error);
        res.status(500).json({ message: 'Error fetching requests' });
    }
};

exports.getAllServices = async (req, res) => {
    try {
        const services = await Service.findAll({
            order: [['createdAt', 'DESC']],
        });
        res.status(200).json(services);
    } catch (error) {
        console.error('Error fetching all services:', error);
        res.status(500).json({ message: 'Error fetching services' });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (user) {
            // Un admin ne devrait pas pouvoir supprimer d'autres admins pour éviter les erreurs
            if (user.role === 'admin') {
                return res.status(403).json({ message: "Impossible de supprimer un administrateur." });
            }
            await user.destroy();
            res.json({ message: 'User removed by admin' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ message: 'Error deleting user' });
    }
};

exports.deleteService = async (req, res) => {
    try {
        const service = await Service.findByPk(req.params.id);
        if (service) {
            await service.destroy();
            res.json({ message: 'Service removed by admin' });
        } else {
            res.status(404).json({ message: 'Service not found' });
        }
    } catch (error) {
        console.error('Error deleting service:', error);
        res.status(500).json({ message: 'Error deleting service' });
    }
};

exports.deleteRequest = async (req, res) => {
    try {
        const request = await ServiceRequest.findByPk(req.params.id);
        if (request) {
            await request.destroy();
            res.json({ message: 'Request removed by admin' });
        } else {
            res.status(404).json({ message: 'Request not found' });
        }
    } catch (error) {
        console.error('Error deleting request:', error);
        res.status(500).json({ message: 'Error deleting request' });
    }
};

exports.getReports = async (req, res) => {
    try {
        const { Report } = require('../models');
        const reports = await Report.findAll({
            order: [['createdAt', 'DESC']]
        });
        res.json(reports);
    } catch (error) {
        console.error('Error fetching reports:', error);
        res.status(500).json({ message: 'Error fetching reports' });
    }
};

exports.updateReport = async (req, res) => {
    try {
        const { Report } = require('../models');
        const report = await Report.findByPk(req.params.id);
        if (!report) {
            return res.status(404).json({ message: 'Report not found' });
        }
        const { status, resolutionNote } = req.body;
        if (['pending', 'resolved', 'dismissed'].includes(status)) {
            report.status = status;
        }
        if (resolutionNote !== undefined) {
            report.resolutionNote = resolutionNote;
        }
        await report.save();
        res.json(report);
    } catch (error) {
        console.error('Error updating report:', error);
        res.status(500).json({ message: 'Error updating report' });
    }
};

exports.toggleSuspendUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        if (user.role === 'admin') {
            return res.status(400).json({ message: 'Cannot suspend an admin account' });
        }
        user.isSuspended = !user.isSuspended;
        await user.save();
        res.json({ id: user.id, isSuspended: user.isSuspended });
    } catch (error) {
        console.error('Error toggling suspension:', error);
        res.status(500).json({ message: 'Error toggling user suspension' });
    }
};

exports.getWeeklyKpi = async (req, res) => {
    try {
        const { Op } = require('sequelize');
        const { AnalyticsEvent, SearchAlert } = require('../models');
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const [activeServices, activeRequests, weeklyEvents, weeklySignups, weeklyAlerts, totalAlerts] = await Promise.all([
            Service.findAll({
                where: {
                    [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: now } }]
                },
                attributes: ['id', 'city', 'category']
            }),
            ServiceRequest.findAll({
                where: { status: { [Op.ne]: 'completed' } },
                attributes: ['id', 'city', 'category']
            }),
            AnalyticsEvent.findAll({
                where: { createdAt: { [Op.gte]: sevenDaysAgo } },
                attributes: ['eventType', 'resultCount', 'city', 'category']
            }),
            User.count({
                where: { createdAt: { [Op.gte]: sevenDaysAgo }, role: { [Op.ne]: 'admin' } }
            }),
            SearchAlert.count({
                where: { createdAt: { [Op.gte]: sevenDaysAgo } }
            }),
            SearchAlert.count()
        ]);

        const countBy = (items, field) => {
            const map = {};
            for (const item of items) {
                const key = item[field] || 'Non renseigné';
                map[key] = (map[key] || 0) + 1;
            }
            return Object.entries(map)
                .map(([name, count]) => ({ name, count }))
                .sort((a, b) => b.count - a.count)
                .slice(0, 8);
        };

        const searchEvents = weeklyEvents.filter((e) => e.eventType === 'search');
        const zeroResultSearches = searchEvents.filter((e) => e.resultCount === 0).length;
        const totalSearches = searchEvents.length;
        const zeroResultRate = totalSearches > 0 ? Math.round((zeroResultSearches / totalSearches) * 100) : 0;
        const matchRate = totalSearches > 0 ? 100 - zeroResultRate : 0;

        const countEvent = (type) => weeklyEvents.filter((e) => e.eventType === type).length;

        res.json({
            periodDays: 7,
            activeServicesCount: activeServices.length,
            activeRequestsCount: activeRequests.length,
            servicesByCity: countBy(activeServices, 'city'),
            servicesByCategory: countBy(activeServices, 'category'),
            requestsByCity: countBy(activeRequests, 'city'),
            weekly: {
                searches: totalSearches,
                zeroResultSearches,
                zeroResultRate,
                matchRate,
                serviceViews: countEvent('service_view'),
                contactClicks: countEvent('contact_click'),
                messagesSent: countEvent('message_sent'),
                signups: weeklySignups,
                alertsCreated: weeklyAlerts,
                totalAlerts
            }
        });
    } catch (error) {
        console.error('Error computing weekly KPI:', error);
        res.status(500).json({ message: 'Error computing weekly KPI' });
    }
};
