--
-- PostgreSQL database dump
--

-- Dumped from database version 14.18 (Homebrew)
-- Dumped by pg_dump version 14.18 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: action_reports; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.action_reports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    lead_id uuid,
    submitted_by_user_id uuid,
    ground_reality text NOT NULL,
    detailed_findings text NOT NULL,
    evidence_quality_rating integer,
    recommended_reward boolean DEFAULT false,
    completion_status text NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT action_reports_completion_status_check CHECK ((completion_status = ANY (ARRAY['UNDER_INQUIRY'::text, 'RESOLVED'::text, 'CLOSED'::text]))),
    CONSTRAINT action_reports_evidence_quality_rating_check CHECK (((evidence_quality_rating >= 1) AND (evidence_quality_rating <= 5))),
    CONSTRAINT action_reports_ground_reality_check CHECK ((ground_reality = ANY (ARRAY['VERIFIED_TRUE'::text, 'FAKE'::text, 'DUPLICATE'::text, 'INSUFFICIENT_INFO'::text])))
);


ALTER TABLE public.action_reports OWNER TO boholabs;

--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    action character varying(255) NOT NULL,
    target_lead_id uuid,
    metadata jsonb,
    "timestamp" timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.audit_logs OWNER TO boholabs;

--
-- Name: knex_migrations; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.knex_migrations (
    id integer NOT NULL,
    name character varying(255),
    batch integer,
    migration_time timestamp with time zone
);


ALTER TABLE public.knex_migrations OWNER TO boholabs;

--
-- Name: knex_migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: boholabs
--

CREATE SEQUENCE public.knex_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.knex_migrations_id_seq OWNER TO boholabs;

--
-- Name: knex_migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: boholabs
--

ALTER SEQUENCE public.knex_migrations_id_seq OWNED BY public.knex_migrations.id;


--
-- Name: knex_migrations_lock; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.knex_migrations_lock (
    index integer NOT NULL,
    is_locked integer
);


ALTER TABLE public.knex_migrations_lock OWNER TO boholabs;

--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE; Schema: public; Owner: boholabs
--

CREATE SEQUENCE public.knex_migrations_lock_index_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.knex_migrations_lock_index_seq OWNER TO boholabs;

--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: boholabs
--

ALTER SEQUENCE public.knex_migrations_lock_index_seq OWNED BY public.knex_migrations_lock.index;


--
-- Name: lead_categories; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.lead_categories (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    priority_weight integer DEFAULT 1
);


ALTER TABLE public.lead_categories OWNER TO boholabs;

--
-- Name: lead_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: boholabs
--

CREATE SEQUENCE public.lead_categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.lead_categories_id_seq OWNER TO boholabs;

--
-- Name: lead_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: boholabs
--

ALTER SEQUENCE public.lead_categories_id_seq OWNED BY public.lead_categories.id;


--
-- Name: leads; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.leads (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    token character varying(255) NOT NULL,
    title character varying(255),
    description text,
    status text DEFAULT 'SUBMITTED'::text,
    priority text DEFAULT 'MEDIUM'::text,
    location_data jsonb,
    is_anonymous boolean DEFAULT false,
    contact_info jsonb,
    assigned_unit_id uuid,
    assigned_user_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    reward_status text DEFAULT 'NONE'::text,
    reward_approved_by uuid,
    category_id integer,
    incident_time timestamp with time zone,
    details jsonb,
    triage_notes text,
    triage_action text,
    assigned_to_user_id uuid,
    assignment_instructions text,
    assigned_at timestamp with time zone,
    is_public boolean DEFAULT true,
    reward_amount character varying(255),
    upvotes integer DEFAULT 0,
    CONSTRAINT leads_priority_check CHECK ((priority = ANY (ARRAY['LOW'::text, 'MEDIUM'::text, 'HIGH'::text, 'CRITICAL'::text]))),
    CONSTRAINT leads_reward_status_check CHECK ((reward_status = ANY (ARRAY['NONE'::text, 'RECOMMENDED'::text, 'APPROVED'::text, 'CLAIMED'::text]))),
    CONSTRAINT leads_status_check CHECK ((status = ANY (ARRAY['SUBMITTED'::text, 'REVIEWED'::text, 'ACTIONED'::text, 'CLOSED'::text, 'REJECTED'::text]))),
    CONSTRAINT leads_triage_action_check CHECK ((triage_action = ANY (ARRAY['ASSIGN_IO'::text, 'FORWARD'::text, 'DISCARD'::text])))
);


ALTER TABLE public.leads OWNER TO boholabs;

--
-- Name: media; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.media (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    lead_id uuid,
    file_path character varying(255) NOT NULL,
    file_type character varying(255) NOT NULL,
    file_hash character varying(255) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.media OWNER TO boholabs;

--
-- Name: units; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.units (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    type text NOT NULL,
    parent_unit_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    district_id uuid,
    CONSTRAINT units_type_check CHECK ((type = ANY (ARRAY['HQ'::text, 'RANGE'::text, 'DISTRICT'::text, 'SUB_DIVISION'::text, 'POLICE_STATION'::text, 'SPECIAL_UNIT'::text])))
);


ALTER TABLE public.units OWNER TO boholabs;

--
-- Name: users; Type: TABLE; Schema: public; Owner: boholabs
--

CREATE TABLE public.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    role text NOT NULL,
    unit_id uuid,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    username character varying(255),
    full_name character varying(255),
    rank character varying(255),
    CONSTRAINT users_role_check CHECK ((role = ANY (ARRAY['SPL_CP'::text, 'JT_CP'::text, 'DCP'::text, 'ACP'::text, 'SHO'::text, 'IO'::text, 'CONSTABLE'::text, 'SPECIAL_UNIT_HEAD'::text])))
);


ALTER TABLE public.users OWNER TO boholabs;

--
-- Name: knex_migrations id; Type: DEFAULT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.knex_migrations ALTER COLUMN id SET DEFAULT nextval('public.knex_migrations_id_seq'::regclass);


--
-- Name: knex_migrations_lock index; Type: DEFAULT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.knex_migrations_lock ALTER COLUMN index SET DEFAULT nextval('public.knex_migrations_lock_index_seq'::regclass);


--
-- Name: lead_categories id; Type: DEFAULT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.lead_categories ALTER COLUMN id SET DEFAULT nextval('public.lead_categories_id_seq'::regclass);


--
-- Data for Name: action_reports; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.action_reports (id, lead_id, submitted_by_user_id, ground_reality, detailed_findings, evidence_quality_rating, recommended_reward, completion_status, created_at) FROM stdin;
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.audit_logs (id, user_id, action, target_lead_id, metadata, "timestamp") FROM stdin;
\.


--
-- Data for Name: knex_migrations; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.knex_migrations (id, name, batch, migration_time) FROM stdin;
1	20250101000000_initial_schema.ts	1	2026-01-10 11:24:36.363+05:30
2	20250103000000_add_reward_status.ts	1	2026-01-10 11:24:36.381+05:30
3	20250103100000_phase1_refinement.ts	1	2026-01-10 11:24:36.392+05:30
4	20250103150000_phase3_cc.ts	1	2026-01-10 11:24:36.402+05:30
5	20260103124053_add_public_flag_to_leads.ts	1	2026-01-10 11:24:36.403+05:30
6	20260104214031_add_upvotes_to_leads.ts	1	2026-01-10 11:24:36.404+05:30
\.


--
-- Data for Name: knex_migrations_lock; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.knex_migrations_lock (index, is_locked) FROM stdin;
1	0
\.


--
-- Data for Name: lead_categories; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.lead_categories (id, name, priority_weight) FROM stdin;
53	Assault	2
56	Narcotics	2
58	Traffic Advisory	1
59	SOS / Emergency	5
60	Terrorism / Threats	5
61	Drug Rackets	4
62	Money Laundering	3
63	Corruption	4
64	Human Trafficking	5
55	Cyber Crime	2
66	Organized Crime	4
67	Missing Persons	4
68	Reward Eligible	3
69	Hotspots	2
57	Terrorism / Security Threat	5
71	Narcotics / Drug Peddling	4
72	Cyber Crime / Phishing	2
52	Theft / Burglary	1
74	Assault / Violence	3
54	Missing Person	4
76	Illegal Arms / Firework	4
77	Organized Crime / Gangs	4
78	Public Nuisance	1
79	Land Grabbing	3
80	Financial Fraud / Ponzi	2
81	Gambling / Illegal Betting	2
82	Women Safety / Harassment	4
83	Child Safety / Labor	4
84	Environmental / Pollution	1
85	Liquor Smuggling	2
86	Cattle Smuggling	2
87	Extortion / Protection Money	4
88	Wanted Criminal Spotted	5
89	Murder (Sec 101 BNS)	5
90	Attempt to Murder (Sec 109 BNS)	5
91	Grievous Hurt (Sec 115 BNS)	4
92	Kidnapping & Abduction (Sec 137 BNS)	5
93	Rape (Sec 63 BNS)	5
94	Snatching (Sec 304 BNS)	3
95	Robbery (Sec 309 BNS)	4
96	Dacoity (Sec 310 BNS)	5
97	Theft (Sec 303 BNS)	2
98	Burglary (Sec 331 BNS)	3
99	Extortion (Sec 308 BNS)	4
100	Organised Crime (Sec 111 BNS)	5
101	Terrorist Act (Sec 113 BNS)	5
102	Cybercrime (Sec 318 BNS)	3
103	Financial Fraud (Sec 316 BNS)	3
104	Drug Trafficking (NDPS)	5
105	Crimes against Women	4
106	Crimes against Senior Citizens	4
107	Public Tranquillity Offences	3
108	Economic Offences	3
\.


--
-- Data for Name: leads; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.leads (id, token, title, description, status, priority, location_data, is_anonymous, contact_info, assigned_unit_id, assigned_user_id, created_at, updated_at, reward_status, reward_approved_by, category_id, incident_time, details, triage_notes, triage_action, assigned_to_user_id, assignment_instructions, assigned_at, is_public, reward_amount, upvotes) FROM stdin;
3cfdb64c-62d7-4351-a50a-165849663d09	APL-2026-013	Appeal: Shell Companies for Money Laundering	Intelligence needed on a nexus of chartered accountants creating fake shell companies for offshore transfers.	SUBMITTED	HIGH	{"lat": 28.6129, "lng": 77.2295, "address": "Financial District"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹5,00,000	0
1ccbac3c-c8a4-4349-8f06-b925c14da6fb	APL-2026-014	Appeal: High-Level Corruption in Public Works	Information on a kickback scheme involving tender allocations for city infrastructure projects.	SUBMITTED	HIGH	{"lat": 28.6139, "lng": 77.209, "address": "Civic Center"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹1,00,000	0
71f43838-fdae-4b53-b379-0ab2b52e0817	APL-2026-015	Appeal: Human Trafficking Transit Point	Reports of suspicious movements of groups of women and children in a transit hotel near the railway station.	SUBMITTED	CRITICAL	{"lat": 28.6448, "lng": 77.2167, "address": "New Delhi Railway Station Area"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹3,00,000	0
890c368b-52fb-443b-ad3d-41259c851713	APL-2026-016	Appeal: Organized Gang Extortion	Traders in the wholesale market being forced to pay 'safety tax' by a new local gang.	SUBMITTED	HIGH	{"lat": 28.6508, "lng": 77.2333, "address": "Chandni Chowk Market"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹75,000	0
730e6600-2e15-4d90-b63c-a3c453b26269	APL-2026-017	Appeal: Illegal Arms Factory Information	Sighting of a clandestine workshop manufacturing improvised firearms in a basement in East Delhi.	SUBMITTED	CRITICAL	{"lat": 28.628, "lng": 77.2787, "address": "East Delhi Industrial Area"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹1,50,000	0
5456b206-2bf6-46a9-89e8-ee5c45910e94	APL-2026-018	Appeal: Cyber Phishing Lead Operator	Tracking the physical location of a high-volume SMS phishing gateway operator targeting local bank users.	SUBMITTED	HIGH	{"lat": 28.6139, "lng": 77.209, "address": "Digital Trace / Localized"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	55	\N	\N	\N	\N	\N	\N	\N	t	₹1,00,000	0
b24d5518-3476-491d-92a2-4a4497fdd019	APL-2026-019	Appeal: Missing Person - Witness Protege	A key witness in a gangland trial has gone missing. Last seen near the district court complex.	SUBMITTED	CRITICAL	{"lat": 28.6139, "lng": 77.209, "address": "Patiala House Courts"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	54	\N	\N	\N	\N	\N	\N	\N	t	₹2,00,000	0
8d32830d-2e8a-4642-ba76-30f182642413	APL-2026-020	Appeal: Illegal Betting Ring During Sports Season	Major bookie operating from a high-rise farmhouse. Responsible for handling crores in illegal wagers.	SUBMITTED	MEDIUM	{"lat": 28.4595, "lng": 77.0266, "address": "Gurugram Border"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹1,00,000	0
57444cb8-b291-4582-9df6-df72621d0d07	SOS-2026-001	SOS: Emergency Medical Crisis near Transit Hub	Citizen collapsed with severe symptoms. Immediate medical stabilization required. Priority 1 dispatch.	ACTIONED	CRITICAL	{"lat": 28.6139, "lng": 77.209, "address": "Delhi Gate Metro"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	N/A	0
0a6b6422-6f13-46e4-be15-cabae6c589cb	TFC-2026-001	Traffic: Severe Road Blockage / Flooding Alert	Heavy flooding at underpass. Traffic halted. Emergency services coordinating clearance. Use alternative routes.	SUBMITTED	HIGH	{"lat": 28.6139, "lng": 77.209, "address": "Minto Road Underpass"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	N/A	0
652ae5c8-bd0a-47e4-a473-6b5037ec6317	INT-2026-001	Suspicious Activity Near Metro Station	Group of individuals seen monitoring commuters near exit 3. Possible pickpocketing ring operating during peak hours.	SUBMITTED	MEDIUM	{"lat": 28.6139, "lng": 77.209, "address": "Rajiv Chowk Metro Station"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.97915+05:30	2026-01-10 11:25:07.97915+05:30	NONE	\N	52	\N	\N	\N	\N	\N	\N	\N	t	\N	0
d9da9c54-5d73-4652-98b0-32d569074757	INT-2026-002	Large Reward: Most Wanted Gangster 'Rocky' Spotted	An individual matching the description of 'Rocky' seen at a local dhaba. He had a deep scar on his left cheek.	REVIEWED	CRITICAL	{"lat": 28.7041, "lng": 77.1025, "address": "GT Road, near Rohini"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.980049+05:30	2026-01-10 11:25:07.980049+05:30	NONE	\N	88	\N	\N	\N	\N	\N	\N	\N	t	₹2,00,000	0
8add0a93-4a0e-42a9-8ea1-5fc5309d6f32	INT-2026-003	Missing Child: 8-year-old Girl	Last seen wearing a yellow frock near the public park at 4 PM yesterday. Name: Priya.	ACTIONED	CRITICAL	{"lat": 28.5244, "lng": 77.1855, "address": "Mehrauli Public Park"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.981124+05:30	2026-01-10 11:25:07.981124+05:30	NONE	\N	54	\N	\N	\N	\N	\N	\N	\N	t	₹50,000	0
9b097b26-6a6f-44f8-abac-9e8565498513	INT-2026-004	Bulk Drug Supply Information	Shipment of suspected synthetic drugs expected at a warehouse in the industrial area tonight.	SUBMITTED	HIGH	{"lat": 28.6508, "lng": 77.3, "address": "Okhla Industrial Area Phase III"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.98194+05:30	2026-01-10 11:25:07.98194+05:30	NONE	\N	71	\N	\N	\N	\N	\N	\N	\N	f	₹75,000	0
4a1ff5cf-fa63-4712-a594-eb156a6c039b	INT-2026-005	Phishing Website Campaign Targeting Seniors	Received a link (delhi-pension-verify.com) that asks for bank details. Appears to be a scam.	SUBMITTED	MEDIUM	{"lat": 28.6139, "lng": 77.209, "address": "Cyber Space"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.982579+05:30	2026-01-10 11:25:07.982579+05:30	NONE	\N	72	\N	\N	\N	\N	\N	\N	\N	t	\N	0
a42c58e4-0769-4248-99f8-cbb3ad93c161	INT-2026-006	Illegal Gas Bottling in Residential Area	Small shop transferring gas between cylinders dangerously. High risk of explosion.	CLOSED	HIGH	{"lat": 28.6692, "lng": 77.2326, "address": "Old Delhi, Chandni Chowk"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.983484+05:30	2026-01-10 11:25:07.983484+05:30	NONE	\N	78	\N	\N	\N	\N	\N	\N	\N	t	\N	0
99cd9da0-7498-4efe-99cb-7503c70b8083	INT-2026-007	Weapon Smuggling Intelligence	Attempt to bring country-made pistols into the city inside a fruit truck across the border.	SUBMITTED	HIGH	{"lat": 28.8244, "lng": 77.1, "address": "Singhu Border"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.984316+05:30	2026-01-10 11:25:07.984316+05:30	NONE	\N	76	\N	\N	\N	\N	\N	\N	\N	f	₹1,00,000	0
3c8c8327-ad40-4240-8a81-e7b3d5256085	INT-2026-008	Night-time Eve Teasing at Bus Stop	Group of bikers harassing women waiting for the last bus home. Constant issue for the past week.	SUBMITTED	HIGH	{"lat": 28.5672, "lng": 77.1908, "address": "Safdarjung Enclave Bus Stop"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.985201+05:30	2026-01-10 11:25:07.985201+05:30	NONE	\N	82	\N	\N	\N	\N	\N	\N	\N	t	\N	0
1eaf37f8-4c9a-402a-a837-94dfe165998e	INT-2026-009	Illegal Gambling Den Operation	Basement of 'Sunshine Apartments' used for high-stakes betting every Sunday night.	REVIEWED	MEDIUM	{"lat": 28.6304, "lng": 77.0819, "address": "Janakpuri"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.986045+05:30	2026-01-10 11:25:07.986045+05:30	NONE	\N	81	\N	\N	\N	\N	\N	\N	\N	t	₹10,000	0
54637fad-10a6-473d-a67a-ec9d4a9d4165	INT-2026-010	Cattle Smuggling Truck Movement	Truck spotted frequently transporting cows illegally towards the state border in the dead of night.	SUBMITTED	MEDIUM	{"lat": 28.4595, "lng": 77.0266, "address": "Gurgaon-Delhi Border"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.986888+05:30	2026-01-10 11:25:07.986888+05:30	NONE	\N	86	\N	\N	\N	\N	\N	\N	\N	t	₹20,000	0
f9d628e0-1180-4b69-95f6-842c7acbbb45	INT-2026-011	Human Trafficking Racket Identified	Broker seen bringing several young girls into an unregistered guest house under false pretenses.	SUBMITTED	CRITICAL	{"lat": 28.6448, "lng": 77.2167, "address": "Paharganj Guest House Area"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.987699+05:30	2026-01-10 11:25:07.987699+05:30	NONE	\N	64	\N	\N	\N	\N	\N	\N	\N	f	₹1,50,000	0
96597ddc-636e-460a-93bb-2cf79fe9d81e	APL-2026-001	Appeal: Identification of Accused in Connaught Place Robbery	Delhi Police is seeking information regarding this individual involved in a robbery at Connaught Place on Feb 15. The suspect was seen on CCTV wearing a red jacket.	SUBMITTED	HIGH	{"lat": 28.6328, "lng": 77.2197, "address": "Inner Circle, Connaught Place"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	52	\N	\N	\N	\N	\N	\N	\N	t	₹25,000	0
f04c958b-3aee-4876-836f-cfb90bcef9b7	APL-2026-002	Appeal: Information on Hit and Run at Dhaula Kuan	Seeking witnesses for a hit and run incident involving a black sedan in the early hours of March 1st near Dhaula Kuan flyover.	SUBMITTED	CRITICAL	{"lat": 28.5918, "lng": 77.1615, "address": "Dhaula Kuan Flyover"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹1,00,000	0
d48df65c-7fff-425e-a56e-511cc7c2a2c5	APL-2026-003	Appeal: 'Shaka' Wanted for Multiple Burglaries	Known alias 'Shaka', height approx 5'10, last seen in the South Delhi area. Information leading to arrest will be highly rewarded.	SUBMITTED	CRITICAL	{"lat": 28.5244, "lng": 77.1855, "address": "South Delhi Districts"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹5,00,000	0
0ecc0405-372c-455e-9345-106c26e24467	APL-2026-004	Appeal: Help Identify Suspect in Cyber Fraud Case	This individual is suspected of operating a fake KYC verification center. Several victims have reported losses.	SUBMITTED	HIGH	{"lat": 28.6139, "lng": 77.209, "address": "Unknown / Digital"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹20,000	0
2ead1eb5-c0d0-4156-9642-e931c609d15b	APL-2026-005	Appeal: Witnesses Needed for Incident near India Gate	Seeking anyone who was present near India Gate yesterday between 7 PM and 8 PM and witnessed a verbal alteration escalate.	SUBMITTED	MEDIUM	{"lat": 28.6129, "lng": 77.2295, "address": "India Gate Lawns"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	\N	0
dd525561-68fd-4c36-8041-3d754bf7cc11	APL-2026-006	Appeal: Missing Person Mr. Rajesh Kumar, Age 65	Suffers from memory loss. Last seen near Tilak Nagar Metro Station. Wearing a blue shirt and khaki trousers.	SUBMITTED	CRITICAL	{"lat": 28.6365, "lng": 77.0915, "address": "Tilak Nagar"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	54	\N	\N	\N	\N	\N	\N	\N	t	₹10,000	0
ee159acb-fc65-4657-b6b3-a298a86b4b21	APL-2026-007	Appeal: Information on Illegal Arms Supplier	Providing intelligence on the storage or distribution of illegal weapons in the North-East district. Confidentiality guaranteed.	SUBMITTED	CRITICAL	{"lat": 28.6813, "lng": 77.2859, "address": "North-East Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹50,000	0
6b5152da-3183-4fc5-a74b-e614473a5b9e	APL-2026-008	Appeal: Suspected Human Trafficking Ring	Information regarding suspicious activity in private guesthouses. Help us protect vulnerable individuals.	SUBMITTED	CRITICAL	{"lat": 28.7041, "lng": 77.1025, "address": "Border Areas"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹1,50,000	0
60aa2149-f910-4176-b30a-79a5c05a3e2a	APL-2026-009	Appeal: Identify Owner of Abandoned Vehicle	A white SUV with license plate DL-3C-XXXX has been abandoned for 3 days. Any info on the owner?	SUBMITTED	MEDIUM	{"lat": 28.5355, "lng": 77.241, "address": "Kalkaji, Pocket 2"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	\N	0
2661ed1e-73ea-4d37-9d01-fdf8701f4d48	APL-2026-010	Appeal: Economic Offender 'S. Malhotra'	Wanted for widespread financial fraud. Suspected to be hiding in a posh colony using a false identity.	SUBMITTED	HIGH	{"lat": 28.6139, "lng": 77.209, "address": "NCR Region"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹5,00,000	0
ae601555-945a-46ce-bb9c-d4795fbd9698	APL-2026-011	Appeal: Information on Terrorist Sleeper Cell	Providing intelligence on individuals radicalizing youth in local community centers. Help prevent coordinated attacks.	SUBMITTED	CRITICAL	{"lat": 28.6139, "lng": 77.209, "address": "Delhi NCR"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	57	\N	\N	\N	\N	\N	\N	\N	t	₹10,00,000	0
f484b4da-eb6a-45ee-b7bf-79606e7469e2	APL-2026-012	Appeal: Major Drug Racket in North Delhi	Seeking info on a synthetic drug distribution network operating from private apartments near university campuses.	SUBMITTED	CRITICAL	{"lat": 28.6813, "lng": 77.209, "address": "North Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.955989+05:30	2026-01-10 11:25:07.955989+05:30	NONE	\N	\N	\N	\N	\N	\N	\N	\N	\N	t	₹2,50,000	0
e10b42f0-5d66-47c9-bc69-09a96edd84b1	INT-2026-012	Gang Recruitment in Local School	External members seen trying to influence school teenagers to join their criminal gang activities.	REVIEWED	HIGH	{"lat": 28.6139, "lng": 77.209, "address": "Civil Lines School District"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.988946+05:30	2026-01-10 11:25:07.988946+05:30	NONE	\N	77	\N	\N	\N	\N	\N	\N	\N	t	₹30,000	0
b04a607b-44e2-40aa-93ff-078a83d37648	INT-2026-013	Land Grabbing Attempt by Local Land Mafia	Public park area being fenced by goons claiming it to be private property with forged documents.	SUBMITTED	MEDIUM	{"lat": 28.7041, "lng": 77.1025, "address": "Vasant Kunj"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.990626+05:30	2026-01-10 11:25:07.990626+05:30	NONE	\N	79	\N	\N	\N	\N	\N	\N	\N	t	\N	0
1852e949-bdf0-4cc6-9357-c803ed1b3b88	INT-2026-014	Industrial Waste Dump in Yamuna River	Chemical units releasing untreated toxic waste directly into the river at 2 AM daily.	SUBMITTED	MEDIUM	{"lat": 28.6139, "lng": 77.209, "address": "Yamuna Bank near Wazirabad"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.991622+05:30	2026-01-10 11:25:07.991622+05:30	NONE	\N	84	\N	\N	\N	\N	\N	\N	\N	t	\N	0
cbfb31cf-c81f-47b6-ab36-eb4d9f9a8216	INT-2026-015	Child Labor in Glass Factory	Children under 14 seen working in extreme heat at a small-scale glass-cutting unit.	ACTIONED	HIGH	{"lat": 28.6508, "lng": 77.3, "address": "Seelampur Industrial Hub"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.992542+05:30	2026-01-10 11:25:07.992542+05:30	NONE	\N	83	\N	\N	\N	\N	\N	\N	\N	t	₹15,000	0
5f7a8a25-c4a9-4110-911f-13c612f44109	INT-2026-016	Massive Liquor Haul Information	Illegal liquor stored in the basement of a grocery store for distribution during local elections.	SUBMITTED	HIGH	{"lat": 28.5355, "lng": 77.391, "address": "Badarpur Border"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.993514+05:30	2026-01-10 11:25:07.993514+05:30	NONE	\N	85	\N	\N	\N	\N	\N	\N	\N	f	₹40,000	0
210e9ee3-6d6b-4c2a-80ae-58424b6810f7	INT-2026-017	Threat Call Recording - Suspicious	Anonymous call received with vague threats of a bomb in a shopping mall. Recording available.	SUBMITTED	CRITICAL	{"lat": 28.4595, "lng": 77.0266, "address": "Select Citywalk, Saket"}	t	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.994361+05:30	2026-01-10 11:25:07.994361+05:30	NONE	\N	57	\N	\N	\N	\N	\N	\N	\N	f	₹5,00,000	0
9a779780-761f-49a3-9ea8-49ee80b1c186	INT-2026-018	Financial Scam: 'Double Your Money' 24-hour Scheme	Group of people persuading vendors to invest their daily earnings with a 100% return guarantee in 24h.	REVIEWED	MEDIUM	{"lat": 28.6139, "lng": 77.209, "address": "Karol Bagh Market Area"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.995187+05:30	2026-01-10 11:25:07.995187+05:30	NONE	\N	80	\N	\N	\N	\N	\N	\N	\N	t	₹5,000	0
f49d3611-ed8e-4903-b82c-c86330e6e7e4	INT-2026-019	Extortion Call Information	Local shopkeeper being threatened for 5 Lakhs 'protection money'. Caller claimed to be part of the 'XYZ gang'.	SUBMITTED	HIGH	{"lat": 28.6304, "lng": 77.0819, "address": "Tilak Nagar"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.995991+05:30	2026-01-10 11:25:07.995991+05:30	NONE	\N	87	\N	\N	\N	\N	\N	\N	\N	f	₹50,000	0
9bd853a7-a797-43ad-8e24-dce9659832b4	INT-2026-020	Violent Brawl in Public Park	Group of young men shouting and using weapons during a violent fight in a public area just now.	ACTIONED	HIGH	{"lat": 28.7041, "lng": 77.1025, "address": "Lodhi Garden"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 11:25:07.996829+05:30	2026-01-10 11:25:07.996829+05:30	NONE	\N	74	\N	\N	\N	\N	\N	\N	\N	t	\N	0
c518ad7a-8962-4b2a-951d-0583ba5d329d	BNS-50-001	Police Appeal: Terrorist Act (Sec 113 BNS) - Ref# 1	Public appeal for intelligence regarding a Terrorist Act (Sec 113 BNS) case in Delhi. Case Ref: BNS-50-001. Information provided will be treated with strict confidentiality. #Terrorist #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	LOW	{"lat": 28.52602127782175, "lng": 77.27224207605619, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-07 00:49:31.133+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	101	\N	\N	\N	\N	\N	\N	\N	t	₹96000	0
4955a443-5737-42cf-abbf-e660cc270eba	BNS-50-002	Police Appeal: Public Tranquillity Offences - Ref# 2	Public appeal for intelligence regarding a Public Tranquillity Offences case in Delhi. Case Ref: BNS-50-002. Information provided will be treated with strict confidentiality. #Public #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	MEDIUM	{"lat": 28.54078909793862, "lng": 77.11479098876191, "address": "Southend, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-01 22:14:46.024+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	107	\N	\N	\N	\N	\N	\N	\N	t	₹24000	0
814a1993-db35-4067-8697-47f990333851	BNS-50-003	Police Appeal: Extortion (Sec 308 BNS) - Ref# 3	Public appeal for intelligence regarding a Extortion (Sec 308 BNS) case in Delhi. Case Ref: BNS-50-003. Information provided will be treated with strict confidentiality. #Extortion #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. See #DigitalEvidence for transaction trails.	SUBMITTED	LOW	{"lat": 28.54779972017536, "lng": 77.21059091240548, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-05 23:10:35.278+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	99	\N	\N	\N	\N	\N	\N	\N	t	\N	0
47d8833c-0211-453c-b395-6cff90a84159	BNS-50-004	Police Appeal: Organised Crime (Sec 111 BNS) - Ref# 4	Public appeal for intelligence regarding a Organised Crime (Sec 111 BNS) case in Delhi. Case Ref: BNS-50-004. Information provided will be treated with strict confidentiality. #Organised #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	MEDIUM	{"lat": 28.588179148478726, "lng": 77.19231209439704, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-10 04:22:10.801+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	100	\N	\N	\N	\N	\N	\N	\N	t	\N	0
0290a2df-0713-4a52-afbe-4da2e5730b64	BNS-50-005	Police Appeal: Cybercrime (Sec 318 BNS) - Ref# 5	Public appeal for intelligence regarding a Cybercrime (Sec 318 BNS) case in Delhi. Case Ref: BNS-50-005. Information provided will be treated with strict confidentiality. #Cybercrime #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	CRITICAL	{"lat": 28.540209816902617, "lng": 77.24308846554847, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-30 14:30:40.643+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	102	\N	\N	\N	\N	\N	\N	\N	t	₹6000	0
9923a201-645f-4c68-aa90-cc9b95a7917f	BNS-50-006	Police Appeal: Kidnapping & Abduction (Sec 137 BNS) - Ref# 6	Public appeal for intelligence regarding a Kidnapping & Abduction (Sec 137 BNS) case in Delhi. Case Ref: BNS-50-006. Information provided will be treated with strict confidentiality. #Kidnapping #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	MEDIUM	{"lat": 28.612567798658272, "lng": 77.21020510256092, "address": "Southend, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-01 20:23:53.474+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	92	\N	\N	\N	\N	\N	\N	\N	t	\N	0
91fa8dfc-ee72-4814-a16b-a5f832f0fbcb	BNS-50-007	Police Appeal: Attempt to Murder (Sec 109 BNS) - Ref# 7	Public appeal for intelligence regarding a Attempt to Murder (Sec 109 BNS) case in Delhi. Case Ref: BNS-50-007. Information provided will be treated with strict confidentiality. #Attempt #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	MEDIUM	{"lat": 28.52239689315993, "lng": 77.14229853491277, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-08 08:01:00.668+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	90	\N	\N	\N	\N	\N	\N	\N	t	₹70000	0
5a71b138-ced2-43d3-9169-bb283259bd0f	BNS-50-008	Police Appeal: Crimes against Women - Ref# 8	Public appeal for intelligence regarding a Crimes against Women case in Delhi. Case Ref: BNS-50-008. Information provided will be treated with strict confidentiality. #Crimes #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	CRITICAL	{"lat": 28.64564007302078, "lng": 77.14502925137104, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-07 23:45:18.82+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	105	\N	\N	\N	\N	\N	\N	\N	t	₹76000	0
ce9e4254-94cc-4739-b293-382cccd03a26	BNS-50-009	Police Appeal: Financial Fraud (Sec 316 BNS) - Ref# 9	Public appeal for intelligence regarding a Financial Fraud (Sec 316 BNS) case in Delhi. Case Ref: BNS-50-009. Information provided will be treated with strict confidentiality. #Financial #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	MEDIUM	{"lat": 28.521294646841103, "lng": 77.27334157022607, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-30 13:29:57.851+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	103	\N	\N	\N	\N	\N	\N	\N	t	₹20000	0
b49dcee5-7192-4539-9da2-ea79c1f0f029	BNS-50-010	Police Appeal: Snatching (Sec 304 BNS) - Ref# 10	Public appeal for intelligence regarding a Snatching (Sec 304 BNS) case in Delhi. Case Ref: BNS-50-010. Information provided will be treated with strict confidentiality. #Snatching #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	LOW	{"lat": 28.606676777914124, "lng": 77.29899307627521, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-31 08:07:04.713+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	94	\N	\N	\N	\N	\N	\N	\N	t	\N	0
6dd27c17-d99d-4793-89eb-2356ff24a207	BNS-50-011	Police Appeal: Dacoity (Sec 310 BNS) - Ref# 11	Public appeal for intelligence regarding a Dacoity (Sec 310 BNS) case in Delhi. Case Ref: BNS-50-011. Information provided will be treated with strict confidentiality. #Dacoity #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	HIGH	{"lat": 28.655947741787415, "lng": 77.29256053729719, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-04 03:01:37.744+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	96	\N	\N	\N	\N	\N	\N	\N	t	₹50000	0
bc548e1c-2233-4474-9147-8fb518d247f0	BNS-50-012	Police Appeal: Extortion (Sec 308 BNS) - Ref# 12	Public appeal for intelligence regarding a Extortion (Sec 308 BNS) case in Delhi. Case Ref: BNS-50-012. Information provided will be treated with strict confidentiality. #Extortion #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	MEDIUM	{"lat": 28.691398775173727, "lng": 77.21675046590165, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-08 06:30:14.895+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	99	\N	\N	\N	\N	\N	\N	\N	t	₹54000	0
d093ecf0-1f29-4e0d-b352-7ae9ce724ff4	BNS-50-013	Police Appeal: Economic Offences - Ref# 13	Public appeal for intelligence regarding a Economic Offences case in Delhi. Case Ref: BNS-50-013. Information provided will be treated with strict confidentiality. #Economic #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	LOW	{"lat": 28.681314854186507, "lng": 77.25425787040429, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-09 03:34:23.384+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	108	\N	\N	\N	\N	\N	\N	\N	t	₹6000	0
b496360d-03cc-4e8d-8038-5baf686708a9	BNS-50-014	Police Appeal: Organised Crime (Sec 111 BNS) - Ref# 14	Public appeal for intelligence regarding a Organised Crime (Sec 111 BNS) case in Delhi. Case Ref: BNS-50-014. Information provided will be treated with strict confidentiality. #Organised #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	MEDIUM	{"lat": 28.501960412179177, "lng": 77.214292439527, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-04 21:44:54.053+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	100	\N	\N	\N	\N	\N	\N	\N	t	₹30000	0
a3d1a438-d742-4dd5-8aef-c6108b1ae985	BNS-50-015	Police Appeal: Murder (Sec 101 BNS) - Ref# 15	Public appeal for intelligence regarding a Murder (Sec 101 BNS) case in Delhi. Case Ref: BNS-50-015. Information provided will be treated with strict confidentiality. #Murder #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. See #DigitalEvidence for transaction trails.	SUBMITTED	MEDIUM	{"lat": 28.627153741664262, "lng": 77.29086808177009, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-30 01:47:17.864+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	89	\N	\N	\N	\N	\N	\N	\N	t	\N	0
aa48ef4f-8f59-4c9e-adf8-25ea38f4dca8	BNS-50-016	Police Appeal: Economic Offences - Ref# 16	Public appeal for intelligence regarding a Economic Offences case in Delhi. Case Ref: BNS-50-016. Information provided will be treated with strict confidentiality. #Economic #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	LOW	{"lat": 28.50477417556741, "lng": 77.2339596844577, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-06 08:48:17.26+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	108	\N	\N	\N	\N	\N	\N	\N	t	₹64000	0
37a3d9b7-6627-4baa-8369-db14d231c210	BNS-50-017	Police Appeal: Terrorist Act (Sec 113 BNS) - Ref# 17	Public appeal for intelligence regarding a Terrorist Act (Sec 113 BNS) case in Delhi. Case Ref: BNS-50-017. Information provided will be treated with strict confidentiality. #Terrorist #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. See #DigitalEvidence for transaction trails.	SUBMITTED	CRITICAL	{"lat": 28.53080725629287, "lng": 77.13008152471187, "address": "Southend, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-31 07:31:21.138+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	101	\N	\N	\N	\N	\N	\N	\N	t	\N	0
b62868a7-7eec-4024-8340-610499bc33e8	BNS-50-018	Police Appeal: Snatching (Sec 304 BNS) - Ref# 18	Public appeal for intelligence regarding a Snatching (Sec 304 BNS) case in Delhi. Case Ref: BNS-50-018. Information provided will be treated with strict confidentiality. #Snatching #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	LOW	{"lat": 28.542080292343986, "lng": 77.23745030371833, "address": "Southend, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-09 13:11:49.242+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	94	\N	\N	\N	\N	\N	\N	\N	t	\N	0
e4d85b9b-5a3f-4d48-a594-6d8528361d14	BNS-50-019	Police Appeal: Snatching (Sec 304 BNS) - Ref# 19	Public appeal for intelligence regarding a Snatching (Sec 304 BNS) case in Delhi. Case Ref: BNS-50-019. Information provided will be treated with strict confidentiality. #Snatching #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	LOW	{"lat": 28.668056692416393, "lng": 77.28043922197874, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-04 03:57:36.995+05:30	2026-01-10 11:25:08.008+05:30	NONE	\N	94	\N	\N	\N	\N	\N	\N	\N	t	₹2000	0
49f51446-d881-4f49-8624-f88c7dc48193	BNS-50-020	Police Appeal: Terrorist Act (Sec 113 BNS) - Ref# 20	Public appeal for intelligence regarding a Terrorist Act (Sec 113 BNS) case in Delhi. Case Ref: BNS-50-020. Information provided will be treated with strict confidentiality. #Terrorist #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	HIGH	{"lat": 28.62124007380685, "lng": 77.18761014658763, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-04 04:30:36.606+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	101	\N	\N	\N	\N	\N	\N	\N	t	₹36000	0
a76d928f-33ae-476c-9f31-880de346d309	BNS-50-021	Police Appeal: Grievous Hurt (Sec 115 BNS) - Ref# 21	Public appeal for intelligence regarding a Grievous Hurt (Sec 115 BNS) case in Delhi. Case Ref: BNS-50-021. Information provided will be treated with strict confidentiality. #Grievous #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. 	SUBMITTED	LOW	{"lat": 28.62995163529774, "lng": 77.28559085742613, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-06 07:59:37.288+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	91	\N	\N	\N	\N	\N	\N	\N	t	₹98000	0
fc14e7b6-49ee-47d9-bacc-ec345f04b233	BNS-50-022	Police Appeal: Robbery (Sec 309 BNS) - Ref# 22	Public appeal for intelligence regarding a Robbery (Sec 309 BNS) case in Delhi. Case Ref: BNS-50-022. Information provided will be treated with strict confidentiality. #Robbery #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	LOW	{"lat": 28.654898301142815, "lng": 77.152657988662, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-07 15:01:41.131+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	95	\N	\N	\N	\N	\N	\N	\N	t	₹92000	0
2f0d3cf8-935d-4b01-9469-1da7bf7e10e7	BNS-50-023	Police Appeal: Organised Crime (Sec 111 BNS) - Ref# 23	Public appeal for intelligence regarding a Organised Crime (Sec 111 BNS) case in Delhi. Case Ref: BNS-50-023. Information provided will be treated with strict confidentiality. #Organised #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	CRITICAL	{"lat": 28.61066238369765, "lng": 77.10202705703797, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-31 19:04:46.203+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	100	\N	\N	\N	\N	\N	\N	\N	t	\N	0
58c7e9a9-832c-4d18-b796-b37787835025	BNS-50-024	Police Appeal: Rape (Sec 63 BNS) - Ref# 24	Public appeal for intelligence regarding a Rape (Sec 63 BNS) case in Delhi. Case Ref: BNS-50-024. Information provided will be treated with strict confidentiality. #Rape #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	CRITICAL	{"lat": 28.665793626160895, "lng": 77.19621729758435, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-05 20:35:41.422+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	93	\N	\N	\N	\N	\N	\N	\N	t	\N	0
c1933c6c-38b3-4a70-ab5d-61eb4bace532	BNS-50-025	Police Appeal: Snatching (Sec 304 BNS) - Ref# 25	Public appeal for intelligence regarding a Snatching (Sec 304 BNS) case in Delhi. Case Ref: BNS-50-025. Information provided will be treated with strict confidentiality. #Snatching #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	CRITICAL	{"lat": 28.595636469909387, "lng": 77.29590477857614, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-30 11:20:39.871+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	94	\N	\N	\N	\N	\N	\N	\N	t	\N	0
b1245914-dbae-4334-bf80-8a2427904d6e	BNS-50-026	Police Appeal: Crimes against Senior Citizens - Ref# 26	Public appeal for intelligence regarding a Crimes against Senior Citizens case in Delhi. Case Ref: BNS-50-026. Information provided will be treated with strict confidentiality. #Crimes #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. See #DigitalEvidence for transaction trails.	SUBMITTED	HIGH	{"lat": 28.549535246637856, "lng": 77.20185043820894, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-07 01:17:06.79+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	106	\N	\N	\N	\N	\N	\N	\N	t	\N	0
64e2a680-e8eb-461e-bb52-cd03a4ff314a	BNS-50-027	Police Appeal: Organised Crime (Sec 111 BNS) - Ref# 27	Public appeal for intelligence regarding a Organised Crime (Sec 111 BNS) case in Delhi. Case Ref: BNS-50-027. Information provided will be treated with strict confidentiality. #Organised #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	HIGH	{"lat": 28.634801813961158, "lng": 77.2301912664807, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-30 13:51:15.207+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	100	\N	\N	\N	\N	\N	\N	\N	t	\N	0
b0fc4766-6de0-430c-8da1-cbac4956555b	BNS-50-028	Police Appeal: Economic Offences - Ref# 28	Public appeal for intelligence regarding a Economic Offences case in Delhi. Case Ref: BNS-50-028. Information provided will be treated with strict confidentiality. #Economic #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	HIGH	{"lat": 28.61886337612011, "lng": 77.15424519069296, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-05 13:55:35.06+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	108	\N	\N	\N	\N	\N	\N	\N	t	\N	0
8ab29261-33a5-4ed9-8e3c-0f7fb0cc5f8e	BNS-50-029	Police Appeal: Snatching (Sec 304 BNS) - Ref# 29	Public appeal for intelligence regarding a Snatching (Sec 304 BNS) case in Delhi. Case Ref: BNS-50-029. Information provided will be treated with strict confidentiality. #Snatching #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. See #DigitalEvidence for transaction trails.	SUBMITTED	LOW	{"lat": 28.671594059416133, "lng": 77.20513810934219, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-01 04:28:06.955+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	94	\N	\N	\N	\N	\N	\N	\N	t	\N	0
56a3b843-985d-45fe-8a66-1bc685e8a7d7	BNS-50-030	Police Appeal: Crimes against Senior Citizens - Ref# 30	Public appeal for intelligence regarding a Crimes against Senior Citizens case in Delhi. Case Ref: BNS-50-030. Information provided will be treated with strict confidentiality. #Crimes #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. 	SUBMITTED	LOW	{"lat": 28.62183955693444, "lng": 77.2811369917917, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-29 21:48:49.978+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	106	\N	\N	\N	\N	\N	\N	\N	t	₹44000	0
5ab8a9ba-e9ea-4e82-bfb5-5cdf5a5a2553	BNS-50-031	Police Appeal: Cybercrime (Sec 318 BNS) - Ref# 31	Public appeal for intelligence regarding a Cybercrime (Sec 318 BNS) case in Delhi. Case Ref: BNS-50-031. Information provided will be treated with strict confidentiality. #Cybercrime #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. 	SUBMITTED	HIGH	{"lat": 28.623905074109846, "lng": 77.25413547053836, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-08 21:42:11.653+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	102	\N	\N	\N	\N	\N	\N	\N	t	₹80000	0
de242b9b-bce6-4f82-8793-8aaee2094767	BNS-50-032	Police Appeal: Economic Offences - Ref# 32	Public appeal for intelligence regarding a Economic Offences case in Delhi. Case Ref: BNS-50-032. Information provided will be treated with strict confidentiality. #Economic #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	MEDIUM	{"lat": 28.69373346985548, "lng": 77.21975860710285, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-02 21:18:40.487+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	108	\N	\N	\N	\N	\N	\N	\N	t	\N	0
40921f00-444d-4aa2-844a-b8a83de38946	BNS-50-033	Police Appeal: Extortion (Sec 308 BNS) - Ref# 33	Public appeal for intelligence regarding a Extortion (Sec 308 BNS) case in Delhi. Case Ref: BNS-50-033. Information provided will be treated with strict confidentiality. #Extortion #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	CRITICAL	{"lat": 28.62797971656902, "lng": 77.25690000696059, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-06 17:59:22.886+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	99	\N	\N	\N	\N	\N	\N	\N	t	₹30000	0
085bcb48-686d-43fb-9bd7-99fe4be0f7b5	BNS-50-034	Police Appeal: Cybercrime (Sec 318 BNS) - Ref# 34	Public appeal for intelligence regarding a Cybercrime (Sec 318 BNS) case in Delhi. Case Ref: BNS-50-034. Information provided will be treated with strict confidentiality. #Cybercrime #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	LOW	{"lat": 28.561839636573247, "lng": 77.11523643057089, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-01 11:13:37.875+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	102	\N	\N	\N	\N	\N	\N	\N	t	\N	0
16265315-5a4a-4dd1-8e52-1c458617b427	BNS-50-035	Police Appeal: Dacoity (Sec 310 BNS) - Ref# 35	Public appeal for intelligence regarding a Dacoity (Sec 310 BNS) case in Delhi. Case Ref: BNS-50-035. Information provided will be treated with strict confidentiality. #Dacoity #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	LOW	{"lat": 28.648331242687615, "lng": 77.26316786248698, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-06 03:44:25.536+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	96	\N	\N	\N	\N	\N	\N	\N	t	₹4000	0
35361820-283b-424a-92b1-aafb1b5f9edc	BNS-50-036	Police Appeal: Robbery (Sec 309 BNS) - Ref# 36	Public appeal for intelligence regarding a Robbery (Sec 309 BNS) case in Delhi. Case Ref: BNS-50-036. Information provided will be treated with strict confidentiality. #Robbery #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	CRITICAL	{"lat": 28.597439621118543, "lng": 77.17384336649162, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2025-12-31 04:54:31.717+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	95	\N	\N	\N	\N	\N	\N	\N	t	₹70000	0
ed4d3f9f-3bc0-4bc6-b81c-aa2133b19500	BNS-50-037	Police Appeal: Drug Trafficking (NDPS) - Ref# 37	Public appeal for intelligence regarding a Drug Trafficking (NDPS) case in Delhi. Case Ref: BNS-50-037. Information provided will be treated with strict confidentiality. #Drug #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. 	SUBMITTED	HIGH	{"lat": 28.59159386881367, "lng": 77.17378015145516, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-05 19:48:59.246+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	104	\N	\N	\N	\N	\N	\N	\N	t	₹40000	0
7c81f95c-5335-4de4-883a-bdd23ff4e300	BNS-50-038	Police Appeal: Murder (Sec 101 BNS) - Ref# 38	Public appeal for intelligence regarding a Murder (Sec 101 BNS) case in Delhi. Case Ref: BNS-50-038. Information provided will be treated with strict confidentiality. #Murder #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	HIGH	{"lat": 28.644011764409107, "lng": 77.22483634456377, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-07 01:31:42.39+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	89	\N	\N	\N	\N	\N	\N	\N	t	\N	0
6e601bcc-624f-4bfb-8588-1f597c9c546e	BNS-50-039	Police Appeal: Attempt to Murder (Sec 109 BNS) - Ref# 39	Public appeal for intelligence regarding a Attempt to Murder (Sec 109 BNS) case in Delhi. Case Ref: BNS-50-039. Information provided will be treated with strict confidentiality. #Attempt #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	CRITICAL	{"lat": 28.60189231039612, "lng": 77.21560624334667, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-09 23:07:17.14+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	90	\N	\N	\N	\N	\N	\N	\N	t	₹76000	0
8f5ee512-9022-4057-8994-bfbdbfe52e08	BNS-50-040	Police Appeal: Organised Crime (Sec 111 BNS) - Ref# 40	Public appeal for intelligence regarding a Organised Crime (Sec 111 BNS) case in Delhi. Case Ref: BNS-50-040. Information provided will be treated with strict confidentiality. #Organised #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	MEDIUM	{"lat": 28.50833814210995, "lng": 77.15672137542514, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-06 15:00:40.398+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	100	\N	\N	\N	\N	\N	\N	\N	t	₹14000	0
c4ed0239-78ff-43d6-a6f5-e5257c6386cc	BNS-50-041	Police Appeal: Crimes against Women - Ref# 41	Public appeal for intelligence regarding a Crimes against Women case in Delhi. Case Ref: BNS-50-041. Information provided will be treated with strict confidentiality. #Crimes #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	MEDIUM	{"lat": 28.605200387640743, "lng": 77.12340890521261, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-09 00:18:48.07+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	105	\N	\N	\N	\N	\N	\N	\N	t	₹32000	0
bd319f19-a21b-4e54-9f79-e13ef901aedf	BNS-50-042	Police Appeal: Kidnapping & Abduction (Sec 137 BNS) - Ref# 42	Public appeal for intelligence regarding a Kidnapping & Abduction (Sec 137 BNS) case in Delhi. Case Ref: BNS-50-042. Information provided will be treated with strict confidentiality. #Kidnapping #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. 	SUBMITTED	HIGH	{"lat": 28.590956618749665, "lng": 77.17129065102662, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-09 13:30:50.078+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	92	\N	\N	\N	\N	\N	\N	\N	t	₹32000	0
bbeba878-28e8-4d15-a0d4-3224f5578471	BNS-50-043	Police Appeal: Drug Trafficking (NDPS) - Ref# 43	Public appeal for intelligence regarding a Drug Trafficking (NDPS) case in Delhi. Case Ref: BNS-50-043. Information provided will be treated with strict confidentiality. #Drug #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	HIGH	{"lat": 28.663404326170344, "lng": 77.19926923020245, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-08 08:59:47.871+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	104	\N	\N	\N	\N	\N	\N	\N	t	\N	0
613c0258-fd46-4b04-8241-d38e38e9113c	BNS-50-044	Police Appeal: Crimes against Women - Ref# 44	Public appeal for intelligence regarding a Crimes against Women case in Delhi. Case Ref: BNS-50-044. Information provided will be treated with strict confidentiality. #Crimes #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	CRITICAL	{"lat": 28.5050235208162, "lng": 77.20218756923182, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-03 12:53:58.77+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	105	\N	\N	\N	\N	\N	\N	\N	t	₹76000	0
e9efba2e-e824-4c12-867e-18b2ba337d4c	BNS-50-045	Police Appeal: Burglary (Sec 331 BNS) - Ref# 45	Public appeal for intelligence regarding a Burglary (Sec 331 BNS) case in Delhi. Case Ref: BNS-50-045. Information provided will be treated with strict confidentiality. #Burglary #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. See #DigitalEvidence for transaction trails.	SUBMITTED	LOW	{"lat": 28.647503102992044, "lng": 77.10297367820044, "address": "Rohini, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-05 04:31:02.998+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	98	\N	\N	\N	\N	\N	\N	\N	t	₹56000	0
cb92499d-56d7-4ff8-bd5d-7ba5907eec89	BNS-50-046	Police Appeal: Robbery (Sec 309 BNS) - Ref# 46	Public appeal for intelligence regarding a Robbery (Sec 309 BNS) case in Delhi. Case Ref: BNS-50-046. Information provided will be treated with strict confidentiality. #Robbery #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. See #DigitalEvidence for transaction trails.	SUBMITTED	HIGH	{"lat": 28.55050083984499, "lng": 77.11315634048958, "address": "Southend, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-08 02:13:58.477+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	95	\N	\N	\N	\N	\N	\N	\N	t	\N	0
3fa58c0a-d171-43f5-b034-df5132cc000f	BNS-50-047	Police Appeal: Robbery (Sec 309 BNS) - Ref# 47	Public appeal for intelligence regarding a Robbery (Sec 309 BNS) case in Delhi. Case Ref: BNS-50-047. Information provided will be treated with strict confidentiality. #Robbery #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. 	SUBMITTED	CRITICAL	{"lat": 28.528733992150276, "lng": 77.28040173789319, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-08 23:05:00.21+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	95	\N	\N	\N	\N	\N	\N	\N	t	\N	0
1a9c5fe3-8127-444e-bc58-ff6d4736e1cf	BNS-50-048	Police Appeal: Robbery (Sec 309 BNS) - Ref# 48	Public appeal for intelligence regarding a Robbery (Sec 309 BNS) case in Delhi. Case Ref: BNS-50-048. Information provided will be treated with strict confidentiality. #Robbery #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. See #DigitalEvidence for transaction trails.	SUBMITTED	CRITICAL	{"lat": 28.54815725552872, "lng": 77.21223372139083, "address": "Vasant Kunj, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-05 19:41:29.969+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	95	\N	\N	\N	\N	\N	\N	\N	t	\N	0
58aeb4bc-9fa2-4de0-8cea-67133494a29e	BNS-50-049	Police Appeal: Rape (Sec 63 BNS) - Ref# 49	Public appeal for intelligence regarding a Rape (Sec 63 BNS) case in Delhi. Case Ref: BNS-50-049. Information provided will be treated with strict confidentiality. #Rape #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence #RewardActive. Attached #CCTV footage shows the suspect in the vicinity.	SUBMITTED	MEDIUM	{"lat": 28.692213165454227, "lng": 77.16059002094813, "address": "Dwarka, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-07 04:42:37.96+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	93	\N	\N	\N	\N	\N	\N	\N	t	₹18000	0
2dcd4c15-5448-43c0-9108-dbf75f859142	BNS-50-050	Police Appeal: Dacoity (Sec 310 BNS) - Ref# 50	Public appeal for intelligence regarding a Dacoity (Sec 310 BNS) case in Delhi. Case Ref: BNS-50-050. Information provided will be treated with strict confidentiality. #Dacoity #DelhiPolice #BNS #SafeDelhi #CitizenIntelligence. Included #AudioIntercept contains vital voice evidence.	SUBMITTED	LOW	{"lat": 28.680249036378363, "lng": 77.18885030385593, "address": "Karol Bagh, Delhi"}	f	\N	e01dfb41-81ec-405b-afd0-833094425c2b	\N	2026-01-06 18:19:21.996+05:30	2026-01-10 11:25:08.009+05:30	NONE	\N	96	\N	\N	\N	\N	\N	\N	\N	t	\N	0
\.


--
-- Data for Name: media; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.media (id, lead_id, file_path, file_type, file_hash, created_at, updated_at) FROM stdin;
7b4d7953-bd5b-420a-8f2d-6d56d80eb81e	c518ad7a-8962-4b2a-951d-0583ba5d329d	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-001	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
1c5bdaea-2dd3-402e-adab-194c9004a107	4955a443-5737-42cf-abbf-e660cc270eba	https://picsum.photos/seed/BNS-50-002/800/600	IMAGE	BNS_HASH_BNS-50-002	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
23f8c9ee-87a7-4e3e-95f8-17f04f872c3e	814a1993-db35-4067-8697-47f990333851	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-003	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
084a1e91-a436-4074-9aac-5752f82d28d8	47d8833c-0211-453c-b395-6cff90a84159	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-004	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
282cdc75-799f-4543-afb4-8fd151efe726	0290a2df-0713-4a52-afbe-4da2e5730b64	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-005	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
b30cfefd-1301-4149-b694-5ee17cef33f1	9923a201-645f-4c68-aa90-cc9b95a7917f	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-006	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
15b731a8-f199-412f-b2e9-9296557e5bea	91fa8dfc-ee72-4814-a16b-a5f832f0fbcb	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-007	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
6a0f32ff-dc1f-4d38-b967-680387cb5500	5a71b138-ced2-43d3-9169-bb283259bd0f	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-008	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
c02c1a27-d669-41d5-a2b7-36388d947430	ce9e4254-94cc-4739-b293-382cccd03a26	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-009	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
ecc07bd8-5686-4e45-8a48-a5a1f18d53a4	b49dcee5-7192-4539-9da2-ea79c1f0f029	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-010	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
0ffd51de-b192-4b5f-9907-4c39971dcf23	6dd27c17-d99d-4793-89eb-2356ff24a207	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-011	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
dc8c1d21-070c-4e3a-aea3-70f677a8a9d5	bc548e1c-2233-4474-9147-8fb518d247f0	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-012	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
61e2894a-8ee7-4e2c-a1f3-096611bcc785	d093ecf0-1f29-4e0d-b352-7ae9ce724ff4	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-013	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
ef7af59e-b393-41fd-85e8-44d7d115f1eb	b496360d-03cc-4e8d-8038-5baf686708a9	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-014	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
c6d908db-5304-4ac6-b048-407260ae013c	a3d1a438-d742-4dd5-8aef-c6108b1ae985	https://twitter.com/delhipolice/status/889150272	OTHER	BNS_HASH_BNS-50-015	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
ce645435-7577-4da8-8657-c5e4ddef449e	aa48ef4f-8f59-4c9e-adf8-25ea38f4dca8	https://picsum.photos/seed/BNS-50-016/800/600	IMAGE	BNS_HASH_BNS-50-016	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
e99b4da4-3044-4ffa-8b57-58c93d5cb470	37a3d9b7-6627-4baa-8369-db14d231c210	https://twitter.com/delhipolice/status/511654375	OTHER	BNS_HASH_BNS-50-017	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
8ea2308f-a512-4e84-af39-12a6ded7b447	b62868a7-7eec-4024-8340-610499bc33e8	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-018	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
44daa72e-8c42-4049-b1c0-9eeb458ae141	e4d85b9b-5a3f-4d48-a594-6d8528361d14	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-019	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
cf210b9b-923f-42c9-a32a-85fe438ce94b	49f51446-d881-4f49-8624-f88c7dc48193	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-020	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
c8cbe133-eded-4828-b449-dc741e64ee31	a76d928f-33ae-476c-9f31-880de346d309	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-021	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
8f1d2bb2-590b-4e9e-b363-18339b653419	fc14e7b6-49ee-47d9-bacc-ec345f04b233	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-022	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
4b2ed421-c8b1-4dee-8ac4-f72fdf8e6a2f	2f0d3cf8-935d-4b01-9469-1da7bf7e10e7	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-023	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
3304e59a-6298-4732-a43f-eedf31017066	58c7e9a9-832c-4d18-b796-b37787835025	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-024	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
31fd80e1-d123-4b94-b4b2-114f848470df	c1933c6c-38b3-4a70-ab5d-61eb4bace532	https://picsum.photos/seed/BNS-50-025/800/600	IMAGE	BNS_HASH_BNS-50-025	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
a2181337-eefc-4a87-813e-775aee675fec	b1245914-dbae-4334-bf80-8a2427904d6e	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-026	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
e42207cc-163d-4681-bfa0-5bb57fd3c1a9	64e2a680-e8eb-461e-bb52-cd03a4ff314a	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-027	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
64d529da-453c-40ba-9b59-d9f17b0850ee	b0fc4766-6de0-430c-8da1-cbac4956555b	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-028	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
8afc2257-29c2-4730-8a95-5c378c6c32fb	8ab29261-33a5-4ed9-8e3c-0f7fb0cc5f8e	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-029	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
63bc6913-f936-444f-9614-9d38a19466e3	56a3b843-985d-45fe-8a66-1bc685e8a7d7	https://picsum.photos/seed/BNS-50-030/800/600	IMAGE	BNS_HASH_BNS-50-030	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
fb28a16f-2eca-487b-baec-6622d0b6e026	5ab8a9ba-e9ea-4e82-bfb5-5cdf5a5a2553	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-031	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
858ec4fa-3462-4f2c-880c-4e74e00c16ba	de242b9b-bce6-4f82-8793-8aaee2094767	https://twitter.com/delhipolice/status/571244124	OTHER	BNS_HASH_BNS-50-032	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
7f9f6efe-7bc4-4986-ae0b-0b13b686bf52	40921f00-444d-4aa2-844a-b8a83de38946	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-033	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
80ddc224-ab12-47e0-9a7c-9fe4e3d8ec50	085bcb48-686d-43fb-9bd7-99fe4be0f7b5	https://picsum.photos/seed/BNS-50-034/800/600	IMAGE	BNS_HASH_BNS-50-034	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
05293db9-31f3-41b0-969a-155e719ee04a	16265315-5a4a-4dd1-8e52-1c458617b427	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-035	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
5a32fc79-8f66-4d3c-b8fa-2af2d9b453d5	35361820-283b-424a-92b1-aafb1b5f9edc	https://picsum.photos/seed/BNS-50-036/800/600	IMAGE	BNS_HASH_BNS-50-036	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
9aabba33-ec81-46eb-8650-358a6b9bb689	ed4d3f9f-3bc0-4bc6-b81c-aa2133b19500	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-037	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
fba4762f-710e-442c-ad28-220fcbd34f10	7c81f95c-5335-4de4-883a-bdd23ff4e300	https://picsum.photos/seed/BNS-50-038/800/600	IMAGE	BNS_HASH_BNS-50-038	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
d6484173-2ec6-476b-813a-7bcc655f9fbf	6e601bcc-624f-4bfb-8588-1f597c9c546e	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-039	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
5db3ffb8-8d12-4593-bc4a-59d2584f8738	8f5ee512-9022-4057-8994-bfbdbfe52e08	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-040	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
6dfe3e1f-7706-43c1-ac35-de827dee8acb	c4ed0239-78ff-43d6-a6f5-e5257c6386cc	https://www.w3schools.com/html/horse.mp3	AUDIO	BNS_HASH_BNS-50-041	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
b2944bcd-9c71-4495-ac46-c331d2ef838a	bd319f19-a21b-4e54-9f79-e13ef901aedf	https://twitter.com/delhipolice/status/710014482	OTHER	BNS_HASH_BNS-50-042	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
a3983dc7-373b-402a-81e2-a236c3ad00e2	bbeba878-28e8-4d15-a0d4-3224f5578471	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-043	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
4b6f833c-cef0-429d-b466-034615f9e478	613c0258-fd46-4b04-8241-d38e38e9113c	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-044	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
0fcb139f-636e-4f7c-83f9-a06cb519db3c	e9efba2e-e824-4c12-867e-18b2ba337d4c	https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf	DOCUMENT	BNS_HASH_BNS-50-045	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
969d1baa-b8c7-467f-b94e-001ee130c62f	cb92499d-56d7-4ff8-bd5d-7ba5907eec89	https://www.w3schools.com/html/mov_bbb.mp4	VIDEO	BNS_HASH_BNS-50-046	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
26de7f66-b729-4742-b0e2-2d3bda83f779	3fa58c0a-d171-43f5-b034-df5132cc000f	https://picsum.photos/seed/BNS-50-047/800/600	IMAGE	BNS_HASH_BNS-50-047	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
f51a49a8-2510-4c5c-8d33-752506f3e993	1a9c5fe3-8127-444e-bc58-ff6d4736e1cf	https://picsum.photos/seed/BNS-50-048/800/600	IMAGE	BNS_HASH_BNS-50-048	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
395a3811-1df6-4eb0-80ff-de51eaf48f93	58aeb4bc-9fa2-4de0-8cea-67133494a29e	https://picsum.photos/seed/BNS-50-049/800/600	IMAGE	BNS_HASH_BNS-50-049	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
7e0161fd-82af-4923-917e-35e9215c1fff	2dcd4c15-5448-43c0-9108-dbf75f859142	https://picsum.photos/seed/BNS-50-050/800/600	IMAGE	BNS_HASH_BNS-50-050	2026-01-10 11:25:08.018+05:30	2026-01-10 11:25:08.018+05:30
\.


--
-- Data for Name: units; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.units (id, name, type, parent_unit_id, created_at, updated_at, district_id) FROM stdin;
ad7ff44e-d8d9-4e58-a513-8fcbb99141f7	Delhi Police HQ	HQ	\N	2026-01-10 11:25:07.934022+05:30	2026-01-10 11:25:07.934022+05:30	\N
46a5e14d-404e-4ef3-9abb-bea64d1d1b23	New Delhi Range	RANGE	ad7ff44e-d8d9-4e58-a513-8fcbb99141f7	2026-01-10 11:25:07.934959+05:30	2026-01-10 11:25:07.934959+05:30	\N
02dfdd28-f18a-4a1c-8443-69dd035e927c	New Delhi District	DISTRICT	46a5e14d-404e-4ef3-9abb-bea64d1d1b23	2026-01-10 11:25:07.936066+05:30	2026-01-10 11:25:07.936066+05:30	\N
3573cf4c-ea8f-421a-818d-941bcdf125cb	Chanakyapuri Sub-Division	SUB_DIVISION	02dfdd28-f18a-4a1c-8443-69dd035e927c	2026-01-10 11:25:07.937414+05:30	2026-01-10 11:25:07.937414+05:30	\N
e01dfb41-81ec-405b-afd0-833094425c2b	PS Chanakyapuri	POLICE_STATION	3573cf4c-ea8f-421a-818d-941bcdf125cb	2026-01-10 11:25:07.938552+05:30	2026-01-10 11:25:07.938552+05:30	\N
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: boholabs
--

COPY public.users (id, name, email, password_hash, role, unit_id, created_at, updated_at, username, full_name, rank) FROM stdin;
92262ab7-2008-4190-a786-0ebeef89c4a7	Spl CP Intelligence	splcp@delhipolice.gov.in	hashed_password_123	SPL_CP	ad7ff44e-d8d9-4e58-a513-8fcbb99141f7	2026-01-10 11:25:07.940016+05:30	2026-01-10 11:25:07.940016+05:30	user_9226	Constable A	Constable
783bf561-a088-43a3-9629-e48b0275de34	DCP New Delhi	dcp.newdelhi@delhipolice.gov.in	hashed_password_123	DCP	02dfdd28-f18a-4a1c-8443-69dd035e927c	2026-01-10 11:25:07.941126+05:30	2026-01-10 11:25:07.941126+05:30	dcp_newdelhi	Vikram Singh, IPS	DCP
3b5dbfac-00bd-45f8-98d4-6a624d2790f8	SHO Chanakyapuri	sho.chanakyapuri@delhipolice.gov.in	hashed_password_123	SHO	e01dfb41-81ec-405b-afd0-833094425c2b	2026-01-10 11:25:07.942097+05:30	2026-01-10 11:25:07.942097+05:30	sho_e01d	Inspector Sharma	Inspector
\.


--
-- Name: knex_migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: boholabs
--

SELECT pg_catalog.setval('public.knex_migrations_id_seq', 6, true);


--
-- Name: knex_migrations_lock_index_seq; Type: SEQUENCE SET; Schema: public; Owner: boholabs
--

SELECT pg_catalog.setval('public.knex_migrations_lock_index_seq', 1, true);


--
-- Name: lead_categories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: boholabs
--

SELECT pg_catalog.setval('public.lead_categories_id_seq', 108, true);


--
-- Name: action_reports action_reports_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.action_reports
    ADD CONSTRAINT action_reports_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: knex_migrations_lock knex_migrations_lock_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.knex_migrations_lock
    ADD CONSTRAINT knex_migrations_lock_pkey PRIMARY KEY (index);


--
-- Name: knex_migrations knex_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.knex_migrations
    ADD CONSTRAINT knex_migrations_pkey PRIMARY KEY (id);


--
-- Name: lead_categories lead_categories_name_unique; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.lead_categories
    ADD CONSTRAINT lead_categories_name_unique UNIQUE (name);


--
-- Name: lead_categories lead_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.lead_categories
    ADD CONSTRAINT lead_categories_pkey PRIMARY KEY (id);


--
-- Name: leads leads_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_pkey PRIMARY KEY (id);


--
-- Name: leads leads_token_unique; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_token_unique UNIQUE (token);


--
-- Name: media media_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);


--
-- Name: units units_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.units
    ADD CONSTRAINT units_pkey PRIMARY KEY (id);


--
-- Name: users users_email_unique; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_unique UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: users users_username_unique; Type: CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_username_unique UNIQUE (username);


--
-- Name: action_reports action_reports_lead_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.action_reports
    ADD CONSTRAINT action_reports_lead_id_foreign FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE CASCADE;


--
-- Name: action_reports action_reports_submitted_by_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.action_reports
    ADD CONSTRAINT action_reports_submitted_by_user_id_foreign FOREIGN KEY (submitted_by_user_id) REFERENCES public.users(id);


--
-- Name: audit_logs audit_logs_target_lead_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_target_lead_id_foreign FOREIGN KEY (target_lead_id) REFERENCES public.leads(id);


--
-- Name: audit_logs audit_logs_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_foreign FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: leads leads_assigned_to_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_assigned_to_user_id_foreign FOREIGN KEY (assigned_to_user_id) REFERENCES public.users(id);


--
-- Name: leads leads_assigned_unit_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_assigned_unit_id_foreign FOREIGN KEY (assigned_unit_id) REFERENCES public.units(id);


--
-- Name: leads leads_assigned_user_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_assigned_user_id_foreign FOREIGN KEY (assigned_user_id) REFERENCES public.users(id);


--
-- Name: leads leads_category_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_category_id_foreign FOREIGN KEY (category_id) REFERENCES public.lead_categories(id);


--
-- Name: leads leads_reward_approved_by_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.leads
    ADD CONSTRAINT leads_reward_approved_by_foreign FOREIGN KEY (reward_approved_by) REFERENCES public.users(id);


--
-- Name: media media_lead_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_lead_id_foreign FOREIGN KEY (lead_id) REFERENCES public.leads(id) ON DELETE CASCADE;


--
-- Name: units units_district_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.units
    ADD CONSTRAINT units_district_id_foreign FOREIGN KEY (district_id) REFERENCES public.units(id) ON DELETE SET NULL;


--
-- Name: units units_parent_unit_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.units
    ADD CONSTRAINT units_parent_unit_id_foreign FOREIGN KEY (parent_unit_id) REFERENCES public.units(id) ON DELETE SET NULL;


--
-- Name: users users_unit_id_foreign; Type: FK CONSTRAINT; Schema: public; Owner: boholabs
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_unit_id_foreign FOREIGN KEY (unit_id) REFERENCES public.units(id);


--
-- PostgreSQL database dump complete
--

