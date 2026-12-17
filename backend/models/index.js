
const sequelize = require('../config/database');
const User = require('./User');
const Service = require('./Service');
const ServiceRequest = require('./ServiceRequest');
const Conversation = require('./Conversation');
const Message = require('./Message');
const Subscription = require('./Subscription');
const SearchAlert = require('./SearchAlert');
const Review = require('./Review');
const Report = require('./Report');
const AnalyticsEvent = require('./AnalyticsEvent');

const LoginLog = require('./LoginLog');

// User-Service relationship (a provider has many services)
User.hasMany(Service, { as: 'offeredServices', foreignKey: 'providerId' });
Service.belongsTo(User, { as: 'provider', foreignKey: 'providerId' });

// User-ServiceRequest relationship (a client has many service requests)
User.hasMany(ServiceRequest, { as: 'requestedServices', foreignKey: 'clientId' });
ServiceRequest.belongsTo(User, { as: 'client', foreignKey: 'clientId' });

// ServiceRequest realized by a provider
User.hasMany(ServiceRequest, { as: 'performedRequests', foreignKey: 'providerId' });
ServiceRequest.belongsTo(User, { as: 'provider', foreignKey: 'providerId' });

// Login Logs
User.hasMany(LoginLog, { foreignKey: 'UserId' }); // Explicit foreign key for clarity
LoginLog.belongsTo(User, { foreignKey: 'UserId' });


// Conversation relationships
// A conversation is between a client and a provider regarding a service
Conversation.belongsTo(User, { as: 'client', foreignKey: 'clientId' });
Conversation.belongsTo(User, { as: 'provider', foreignKey: 'providerId' });
Conversation.belongsTo(Service, { as: 'service', foreignKey: 'ServiceId' });
Conversation.belongsTo(ServiceRequest, { as: 'serviceRequest', foreignKey: 'ServiceRequestId' });

// Message relationships
// A message belongs to a conversation and is sent by a user
Message.belongsTo(Conversation, { foreignKey: 'conversationId' });
Conversation.hasMany(Message, { as: 'messages', foreignKey: 'conversationId' });
Message.belongsTo(User, { as: 'sender', foreignKey: 'senderId' });

// Subscription relationships
User.hasMany(Subscription, { as: 'subscriptions', foreignKey: 'userId' });
Subscription.belongsTo(User, { as: 'user', foreignKey: 'userId' });

// Review relationships
User.hasMany(Review, { as: 'receivedReviews', foreignKey: 'providerId' });
User.hasMany(Review, { as: 'authoredReviews', foreignKey: 'authorId' });
Review.belongsTo(User, { as: 'provider', foreignKey: 'providerId' });
Review.belongsTo(User, { as: 'author', foreignKey: 'authorId' });
Review.belongsTo(Service, { as: 'service', foreignKey: 'serviceId' });

const db = {
  sequelize,
  User,
  Service,
  ServiceRequest,
  Conversation,
  Message,
  Subscription,
  SearchAlert,
  Review,
  Report,
  AnalyticsEvent,
  LoginLog
};

module.exports = db;
