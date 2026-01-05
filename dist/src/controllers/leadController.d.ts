import { type Request, type Response } from 'express';
export declare const submitLead: (req: Request, res: Response) => Promise<void>;
export declare const getPublicLeads: (req: Request, res: Response) => Promise<void>;
export declare const getLeads: (req: Request, res: Response) => Promise<void>;
export declare const trackLead: (req: Request, res: Response) => Promise<void>;
export declare const getPublicLeadDetail: (req: Request, res: Response) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const voteLead: (req: Request, res: Response) => Promise<void>;
//# sourceMappingURL=leadController.d.ts.map