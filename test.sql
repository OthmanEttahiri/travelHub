--
-- PostgreSQL database dump
--

\restrict ctYLK7Wnb04NAARQ6Ds3GHgQ8P4QyV8wMC6zVdYFqyOGDYRukfcj1GZOD9SpHlC

-- Dumped from database version 18.2
-- Dumped by pg_dump version 18.2

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_offers_company_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_offers_company_type AS ENUM (
    'bus',
    'flight'
);


ALTER TYPE public.enum_offers_company_type OWNER TO postgres;

--
-- Name: enum_reservations_luggage_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_reservations_luggage_type AS ENUM (
    'free',
    '10kg',
    '20kg'
);


ALTER TYPE public.enum_reservations_luggage_type OWNER TO postgres;

--
-- Name: enum_reservations_meal_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_reservations_meal_type AS ENUM (
    'none',
    'snack',
    'light',
    'standard',
    'premium',
    'deluxe'
);


ALTER TYPE public.enum_reservations_meal_type OWNER TO postgres;

--
-- Name: enum_reservations_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_reservations_status AS ENUM (
    'pending',
    'confirmed',
    'cancelled'
);


ALTER TYPE public.enum_reservations_status OWNER TO postgres;

--
-- Name: enum_users_company_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_users_company_type AS ENUM (
    'bus',
    'flight'
);


ALTER TYPE public.enum_users_company_type OWNER TO postgres;

--
-- Name: enum_users_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public.enum_users_role AS ENUM (
    'user',
    'admin',
    'company_admin',
    'company_member',
    'guest'
);


ALTER TYPE public.enum_users_role OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: offers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.offers (
    id integer NOT NULL,
    description text NOT NULL,
    depart character varying(255) NOT NULL,
    arrive character varying(255) NOT NULL,
    price numeric(10,2) NOT NULL,
    date date NOT NULL,
    image character varying(255),
    number_places integer NOT NULL,
    disponible_places integer NOT NULL,
    company character varying(255) NOT NULL,
    company_type public.enum_offers_company_type NOT NULL,
    created_by integer NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.offers OWNER TO postgres;

--
-- Name: offers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.offers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.offers_id_seq OWNER TO postgres;

--
-- Name: offers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.offers_id_seq OWNED BY public.offers.id;


--
-- Name: reservations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.reservations (
    id integer NOT NULL,
    id_offer integer NOT NULL,
    id_user integer NOT NULL,
    number_places_reserved integer NOT NULL,
    luggage_type public.enum_reservations_luggage_type DEFAULT 'free'::public.enum_reservations_luggage_type,
    meal_type public.enum_reservations_meal_type DEFAULT 'none'::public.enum_reservations_meal_type,
    total_price numeric(10,2) NOT NULL,
    status public.enum_reservations_status DEFAULT 'pending'::public.enum_reservations_status NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.reservations OWNER TO postgres;

--
-- Name: reservations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reservations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reservations_id_seq OWNER TO postgres;

--
-- Name: reservations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reservations_id_seq OWNED BY public.reservations.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    id integer NOT NULL,
    company character varying(255),
    company_type public.enum_users_company_type,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    role public.enum_users_role DEFAULT 'user'::public.enum_users_role NOT NULL,
    company_admin_id integer,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: COLUMN users.company_admin_id; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public.users.company_admin_id IS 'References the company_admin for company_member users';


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: offers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offers ALTER COLUMN id SET DEFAULT nextval('public.offers_id_seq'::regclass);


--
-- Name: reservations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservations ALTER COLUMN id SET DEFAULT nextval('public.reservations_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: offers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.offers (id, description, depart, arrive, price, date, image, number_places, disponible_places, company, company_type, created_by, "createdAt", "updatedAt") FROM stdin;
1	Special flight offer: enjoy reduced fares on selected routes for a limited time. Book now and travel for less.	Paris	Madrid	100.00	2026-05-15	offer-1772107691976-356674528.jpg	79	79	Air Arabia	flight	2	2026-02-26 12:06:38.311+00	2026-02-26 12:08:11.99+00
6	Travel comfortably for less. Take advantage of our limited-time bus deals on popular routes.	Milan	Rome	35.00	2026-05-07	offer-1772108587585-337967119.jpg	40	40	flixbus	bus	11	2026-02-26 12:23:07.608+00	2026-02-26 12:23:07.608+00
3	Take off for less. Discover our exclusive flight offer with discounted fares on top routes. Book today before prices rise.	Tokyo	New York	150.00	2026-06-11	offer-1772108065153-335720820.jpg	100	99	Ryanair	flight	5	2026-02-26 12:14:25.163+00	2026-02-26 12:27:12.924+00
5	Save more on every trip. Enjoy discounted bus tickets on selected routes. Book early and pay less.	Madrid	Barcelona	25.00	2026-03-25	offer-1772108448655-30348025.jpg	40	39	Blablacar	bus	8	2026-02-26 12:20:48.699+00	2026-02-26 12:28:59.833+00
2	Limited-time flight deal: save on selected destinations and enjoy comfortable travel at a lower price. Seats are limited.	Paris	Rabat	120.00	2026-03-20	offer-1772107810573-331446785.jpg	70	68	Air Arabia	flight	2	2026-02-26 12:10:10.601+00	2026-02-26 12:30:39.966+00
4	Special bus offer: travel to your favorite destinations at reduced fares for a limited time.	Rabat	Casablanca	30.00	2026-04-09	offer-1772108405105-987580298.jpg	40	39	Blablacar	bus	8	2026-02-26 12:20:05.111+00	2026-02-26 12:31:40.283+00
\.


--
-- Data for Name: reservations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reservations (id, id_offer, id_user, number_places_reserved, luggage_type, meal_type, total_price, status, "createdAt", "updatedAt") FROM stdin;
3	3	14	1	10kg	deluxe	200.00	confirmed	2026-02-26 12:27:12.922+00	2026-02-26 12:28:21.76+00
4	5	14	1	free	deluxe	50.00	confirmed	2026-02-26 12:28:59.831+00	2026-02-26 12:29:37.3+00
5	2	15	2	20kg	deluxe	390.00	confirmed	2026-02-26 12:30:39.965+00	2026-02-26 12:30:46.747+00
6	4	15	1	free	none	30.00	confirmed	2026-02-26 12:31:40.281+00	2026-02-26 12:32:11.584+00
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, company, company_type, email, password, role, company_admin_id, "createdAt", "updatedAt") FROM stdin;
1	\N	\N	travelhub-admin@gmail.com	$2b$10$RABpbQg02gy/NrJ1D2kEp.48lLjQSwwrZasY3JylsZdjVghI3YdVe	admin	\N	2026-02-26 11:48:29.618+00	2026-02-26 11:48:29.618+00
2	Air Arabia	flight	airarabia-admin@gmail.com	$2b$10$CXvJiiXKHcdsNJHzqdXsgO40Xi4w5N.HktiCAnimo1nOXlioaAEma	company_admin	\N	2026-02-26 12:02:41.014+00	2026-02-26 12:02:41.014+00
3	Air Arabia	flight	airarabia-member1@gmail.com	$2b$10$Wghy9DWoizYt9y7/LX/GzeOXBx4d52.F3lbxwM2eV48NNRvuYXglu	company_member	2	2026-02-26 12:03:06.3+00	2026-02-26 12:04:43.426+00
4	Air Arabia	flight	airarabia-member2@gmail.com	$2b$10$0h3ww6abnyKuCnXxgpTCPOOmZscjPM9NR5HvkUn5cPsyRvD77.i9q	company_member	2	2026-02-26 12:05:22.567+00	2026-02-26 12:05:22.567+00
5	Ryanair	flight	ryanair-admin@gmail.com	$2b$10$YKDtkpNDota5m0dB6mU54O1qAjPypdRYgDGu9zWSr8l0dJOBQ.YZ6	company_admin	\N	2026-02-26 12:11:12.314+00	2026-02-26 12:11:12.314+00
7	Ryanair	flight	ryanair-member2@gmail.com	$2b$10$95natFH9PuC6K5tafbbsIO0v3si52QEQNit7q8l/5/vT/J4H9kkuK	company_member	5	2026-02-26 12:11:58.458+00	2026-02-26 12:11:58.458+00
6	Ryanair	flight	ryanair-member1@gmail.com	$2b$10$iZR8kninF7rOBQrZ1Uaqje92zYEtfAvJ44vJ.v5nDAFXA/49Bm9xS	company_member	5	2026-02-26 12:11:39.789+00	2026-02-26 12:12:53.874+00
8	Blablacar	bus	blablacar-admin@gmail.com	$2b$10$WTyLgY9qP.4ZzzGxH7czgOzOJ7ZZUzcufbZT7Xu/ICx5fJ8mHO8dK	company_admin	\N	2026-02-26 12:15:15.66+00	2026-02-26 12:15:15.66+00
9	Blablacar	bus	blablacar-member1@gmail.com	$2b$10$sbCB8nPXVDOPmNKLcghile72QzCwbnDb/rnV9QtrFMWuLVLG63M1S	company_member	8	2026-02-26 12:15:31.855+00	2026-02-26 12:15:31.855+00
10	Blablacar	bus	blablacar-member2@gmail.com	$2b$10$OM/GRm319DmT7/6a4sVuuugnBGtk/THjbORpn8zCvTuBbvXvQVDC6	company_member	8	2026-02-26 12:15:54.1+00	2026-02-26 12:15:54.1+00
11	flixbus	bus	flixbus-admin@gmail.com	$2b$10$DdxO3gMnWLWf.LCxhIZGueI9q8rHLXQdPKop5GnVgtutDkVVkaEs2	company_admin	\N	2026-02-26 12:21:19.811+00	2026-02-26 12:21:19.811+00
12	flixbus	bus	flixbus-member1@gmail.com	$2b$10$UtGgvZ.Buond104GvpZ05eNhU.f8xppgCrHrCSzl8EsL1seyTUufO	company_member	11	2026-02-26 12:21:40.772+00	2026-02-26 12:21:40.772+00
13	flixbus	bus	flixbus-member2@gmail.com	$2b$10$sh8IpegK8RrehBHDLhyvO.D8dlpK7eFh1ZClb3wcZtYYiWeTG1ehS	company_member	11	2026-02-26 12:22:02.333+00	2026-02-26 12:22:02.333+00
14	\N	\N	othmanettahiri2@gmail.com	$2b$10$9AsBqPgldnSJjeT8mHiQVOFbCydvNaf5xOsec0lUfcUDFjP4h1UkS	user	\N	2026-02-26 12:24:07.629+00	2026-02-26 12:24:07.629+00
15	\N	\N	othmantahiri9@gmail.com	$2b$10$hl/6Ii7yi9Q.QCuqY5Z4d.ssp.7JDBNBpWJPdB.lS7SYhPmi6wWL2	user	\N	2026-02-26 12:30:16.964+00	2026-02-26 12:30:16.964+00
\.


--
-- Name: offers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.offers_id_seq', 6, true);


--
-- Name: reservations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reservations_id_seq', 6, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 15, true);


--
-- Name: offers offers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offers
    ADD CONSTRAINT offers_pkey PRIMARY KEY (id);


--
-- Name: reservations reservations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT reservations_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_email_key1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key1 UNIQUE (email);


--
-- Name: users users_email_key2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key2 UNIQUE (email);


--
-- Name: users users_email_key3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key3 UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: reservations_id_offer_id_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX reservations_id_offer_id_user ON public.reservations USING btree (id_offer, id_user);


--
-- Name: offers offers_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.offers
    ADD CONSTRAINT offers_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: reservations reservations_id_offer_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT reservations_id_offer_fkey FOREIGN KEY (id_offer) REFERENCES public.offers(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: reservations reservations_id_user_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reservations
    ADD CONSTRAINT reservations_id_user_fkey FOREIGN KEY (id_user) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: users users_company_admin_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_company_admin_id_fkey FOREIGN KEY (company_admin_id) REFERENCES public.users(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict ctYLK7Wnb04NAARQ6Ds3GHgQ8P4QyV8wMC6zVdYFqyOGDYRukfcj1GZOD9SpHlC

