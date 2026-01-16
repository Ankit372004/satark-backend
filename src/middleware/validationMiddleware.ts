import Joi from 'joi';
import { type Request, type Response, type NextFunction } from 'express';

// UUID validation regex
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Validates UUID format in route params
 */
export const validateUUID = (req: Request, res: Response, next: NextFunction): void => {
    const { id } = req.params;

    if (!id || !UUID_REGEX.test(id)) {
        res.status(400).json({ error: 'Invalid ID format' });
        return;
    }

    next();
};

/**
 * Lead creation validation schema
 */
const leadCreationSchema = Joi.object({
    incident_details: Joi.object({
        title: Joi.string().required().min(3).max(500),
        description: Joi.string().required().min(10),
        name: Joi.string().optional(),
        contact: Joi.string().optional(),
    }).required(),

    identity_mode: Joi.string().valid('ANONYMOUS', 'NAMED', 'OFFICIAL').required(),

    jurisdiction_id: Joi.string().uuid().optional(),

    incident_time: Joi.date().iso().optional(),

    category_id: Joi.string().optional(),

    priority: Joi.string().valid('LOW', 'MEDIUM', 'HIGH', 'CRITICAL').optional(),

    status: Joi.string().valid(
        'SUBMITTED', 'REVIEWED', 'ACTIONED', 'CLOSED', 'REJECTED',
        'WANTED', 'MISSING', 'ALERT', 'INFO_SEEKING'
    ).optional(),

    details: Joi.object().optional(),

    is_public: Joi.boolean().optional(),

    parent_lead_id: Joi.string().uuid().optional(),

    reward_amount: Joi.string().optional().allow(null),
});

/**
 * Validates lead creation request
 */
export const validateLeadCreation = (req: Request, res: Response, next: NextFunction): void => {
    // Extract payload from multipart form data if present
    const payload = req.body.payload ? JSON.parse(req.body.payload) : req.body;

    const { error, value } = leadCreationSchema.validate(payload, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        const errors = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message,
        }));

        res.status(400).json({
            error: 'Validation failed',
            details: errors,
        });
        return;
    }

    // Store validated data back
    if (req.body.payload) {
        req.body.payload = JSON.stringify(value);
    } else {
        req.body = value;
    }

    next();
};

/**
 * Login validation schema
 */
const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required().min(6),
});

/**
 * Validates login request
 */
export const validateLogin = (req: Request, res: Response, next: NextFunction): void => {
    const { error } = loginSchema.validate(req.body, { abortEarly: false });

    if (error) {
        const errors = error.details.map(detail => detail.message);
        res.status(400).json({
            error: 'Validation failed',
            details: errors,
        });
        return;
    }

    next();
};

/**
 * Status update validation schema
 */
const statusUpdateSchema = Joi.object({
    status: Joi.string().valid(
        'SUBMITTED', 'REVIEWED', 'ACTIONED', 'CLOSED', 'REJECTED',
        'WANTED', 'MISSING', 'ALERT', 'INFO_SEEKING'
    ).optional(),

    reward_action: Joi.string().valid('RECOMMEND', 'APPROVE', 'CLAIM').optional(),
});

/**
 * Validates status update request
 */
export const validateStatusUpdate = (req: Request, res: Response, next: NextFunction): void => {
    const { error } = statusUpdateSchema.validate(req.body, { abortEarly: false });

    if (error) {
        const errors = error.details.map(detail => detail.message);
        res.status(400).json({
            error: 'Validation failed',
            details: errors,
        });
        return;
    }

    next();
};

export default {
    validateUUID,
    validateLeadCreation,
    validateLogin,
    validateStatusUpdate,
};
