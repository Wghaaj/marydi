--
-- PostgreSQL database dump
--

\restrict enXrfvkNduKXwnJJyrxbUNISZdu0wxso5AK5NQN6tFwOwRNAdoIPhTgyGbrPOI4

-- Dumped from database version 18.6 (Debian 18.6-1.pgdg13+2)
-- Dumped by pg_dump version 18.6 (Debian 18.6-1.pgdg13+2)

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: CustomerAddress; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public."CustomerAddress" (
    id integer NOT NULL,
    "customerId" integer NOT NULL,
    label character varying(50),
    "firstName" character varying(50) NOT NULL,
    "lastName" character varying(70) NOT NULL,
    "addressLine1" character varying(150) NOT NULL,
    "addressLine2" character varying(150),
    city character varying(100) NOT NULL,
    postcode character varying(20) NOT NULL,
    country character varying(2) DEFAULT 'GB'::character varying NOT NULL,
    "isDefault" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: CustomerAddress_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public."CustomerAddress_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: CustomerAddress_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public."CustomerAddress_id_seq" OWNED BY public."CustomerAddress".id;


--
-- Name: account; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.account (
    id integer NOT NULL,
    "accountId" text NOT NULL,
    "providerId" text NOT NULL,
    "userId" integer NOT NULL,
    "accessToken" text,
    "refreshToken" text,
    "idToken" text,
    "accessTokenExpiresAt" timestamp(3) without time zone,
    "refreshTokenExpiresAt" timestamp(3) without time zone,
    scope text,
    password text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: account_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.account_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: account_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.account_id_seq OWNED BY public.account.id;


--
-- Name: colour; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.colour (
    id integer NOT NULL,
    name character varying(50) NOT NULL
);


--
-- Name: colour_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.colour_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: colour_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.colour_id_seq OWNED BY public.colour.id;


--
-- Name: customer; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customer (
    id integer NOT NULL,
    firstname character varying(50) NOT NULL,
    lastname character varying(70) NOT NULL,
    phone character varying(30),
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    email text NOT NULL,
    "emailVerified" boolean DEFAULT false NOT NULL,
    image text,
    name text NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "banExpires" timestamp(3) without time zone,
    "banReason" text,
    banned boolean DEFAULT false,
    role text DEFAULT 'user'::text
);


--
-- Name: customer_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.customer_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: customer_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.customer_id_seq OWNED BY public.customer.id;


--
-- Name: customerorder; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customerorder (
    id integer NOT NULL,
    customerid integer,
    total numeric(10,2) NOT NULL,
    status character varying(50) DEFAULT 'PENDING'::character varying NOT NULL,
    deliveryaddress text,
    createdat timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    paidat timestamp(3) without time zone,
    paymentstatus character varying(50) DEFAULT 'PENDING'::character varying NOT NULL,
    stripecheckoutsessionid text,
    stripepaymentintentid text,
    updatedat timestamp(3) without time zone NOT NULL,
    deliveryphone character varying(30),
    addressline1 character varying(150),
    addressline2 character varying(150),
    city character varying(100),
    country character varying(2) DEFAULT 'GB'::character varying,
    email character varying(255),
    fulfilmentmethod character varying(20),
    fullname character varying(150),
    giftrecipientname character varying(150),
    isgift boolean DEFAULT false NOT NULL,
    occasion character varying(100),
    phone character varying(30),
    postcode character varying(20),
    shippingcost numeric(10,2) DEFAULT 0 NOT NULL,
    shippingservice character varying(100),
    shippingweightgrams integer
);


--
-- Name: customerorder_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.customerorder_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: customerorder_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.customerorder_id_seq OWNED BY public.customerorder.id;


--
-- Name: orderitem; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orderitem (
    id integer NOT NULL,
    orderid integer NOT NULL,
    productid integer NOT NULL,
    scentid integer NOT NULL,
    quantity integer NOT NULL,
    price numeric(10,2) NOT NULL,
    customrequest text
);


--
-- Name: orderitem_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orderitem_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orderitem_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orderitem_id_seq OWNED BY public.orderitem.id;


--
-- Name: orderitemcolour; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orderitemcolour (
    orderitemid integer NOT NULL,
    colourid integer NOT NULL
);


--
-- Name: product; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.product (
    id integer NOT NULL,
    name character varying(150) NOT NULL,
    description text NOT NULL,
    price numeric(10,2) NOT NULL,
    image1 character varying(500) NOT NULL,
    image2 character varying(500),
    image3 character varying(500),
    image4 character varying(500),
    waxtype character varying(50),
    width character varying(20),
    height character varying(20),
    weightgrams integer,
    isactive boolean DEFAULT true NOT NULL
);


--
-- Name: product_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.product_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: product_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.product_id_seq OWNED BY public.product.id;


--
-- Name: scent; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.scent (
    id integer NOT NULL,
    name character varying(50) NOT NULL
);


--
-- Name: scent_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.scent_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: scent_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.scent_id_seq OWNED BY public.scent.id;


--
-- Name: session; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.session (
    id integer NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    token text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    "userId" integer NOT NULL,
    "impersonatedBy" text
);


--
-- Name: session_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.session_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: session_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.session_id_seq OWNED BY public.session.id;


--
-- Name: verification; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.verification (
    id integer NOT NULL,
    identifier text NOT NULL,
    value text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


--
-- Name: verification_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.verification_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: verification_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.verification_id_seq OWNED BY public.verification.id;


--
-- Name: CustomerAddress id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."CustomerAddress" ALTER COLUMN id SET DEFAULT nextval('public."CustomerAddress_id_seq"'::regclass);


--
-- Name: account id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account ALTER COLUMN id SET DEFAULT nextval('public.account_id_seq'::regclass);


--
-- Name: colour id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colour ALTER COLUMN id SET DEFAULT nextval('public.colour_id_seq'::regclass);


--
-- Name: customer id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customer ALTER COLUMN id SET DEFAULT nextval('public.customer_id_seq'::regclass);


--
-- Name: customerorder id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customerorder ALTER COLUMN id SET DEFAULT nextval('public.customerorder_id_seq'::regclass);


--
-- Name: orderitem id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem ALTER COLUMN id SET DEFAULT nextval('public.orderitem_id_seq'::regclass);


--
-- Name: product id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product ALTER COLUMN id SET DEFAULT nextval('public.product_id_seq'::regclass);


--
-- Name: scent id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scent ALTER COLUMN id SET DEFAULT nextval('public.scent_id_seq'::regclass);


--
-- Name: session id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session ALTER COLUMN id SET DEFAULT nextval('public.session_id_seq'::regclass);


--
-- Name: verification id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification ALTER COLUMN id SET DEFAULT nextval('public.verification_id_seq'::regclass);


--
-- Data for Name: CustomerAddress; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public."CustomerAddress" (id, "customerId", label, "firstName", "lastName", "addressLine1", "addressLine2", city, postcode, country, "isDefault", "createdAt", "updatedAt") FROM stdin;
3	1	\N	Wghaaj	Kravchuk	kjhbo	oihouh	khou	LOJHL	GB	t	2026-11-01 14:48:20.559	2026-11-01 14:48:20.559
\.


--
-- Data for Name: account; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.account (id, "accountId", "providerId", "userId", "accessToken", "refreshToken", "idToken", "accessTokenExpiresAt", "refreshTokenExpiresAt", scope, password, "createdAt", "updatedAt") FROM stdin;
1	1	credential	1	\N	\N	\N	\N	\N	\N	20acaf0a05b183feabef4fc9aff6ac3c:c1e2909af6479e470b9118f6c7d6d3a2472b308f4bc9c071e7082996cdd1a13a4754845aa45dabf29e1f8a49f376789b0dac8b09e7b832f07280511a289d54f2	2026-10-19 15:40:27.565	2026-11-09 13:03:21.143
2	2	credential	2	\N	\N	\N	\N	\N	\N	b355602813bf9293929c7da37167df84:2eb2873bd2aa254ac63d068e3c12a881015a77d57beb059e51b545c66dfc7a73698cfdaf9ad0ec736ef863725c6fe6ee752ceff7ca063f078186fe2446604b2c	2026-11-12 20:35:25.098	2026-11-12 20:35:25.098
3	3	credential	3	\N	\N	\N	\N	\N	\N	6ebfb8c7ba1d6b65dad6f52fa63c735e:dbd92d26bc31a1ad668db5cc9e31a7d97abf8228ff336192075f8d679daa8f562e8c9aa46455706ad390d038f9f67bc9aa67cf5f9bab4fbe45fbcc83a98b81ec	2026-12-04 23:13:52.567	2026-12-04 23:13:52.567
\.


--
-- Data for Name: colour; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.colour (id, name) FROM stdin;
10	White
11	Beige
12	Orange
13	Pink
14	Red
15	Blue
16	Navy blue
17	Teal
18	Green
19	Brown
20	Custom
\.


--
-- Data for Name: customer; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.customer (id, firstname, lastname, phone, "createdAt", email, "emailVerified", image, name, "updatedAt", "banExpires", "banReason", banned, role) FROM stdin;
1	Wghaaj	Kravchuk	+447493208453	2026-10-19 15:40:27.552	dianakravchuk.uk@gmail.com	f	\N	Wghaaj Kravchuk	2026-10-19 21:38:11.936	\N	\N	f	user
2	Diana	Kravchuk	+447493208453	2026-11-12 20:35:25.09	dianatatarenko160@gmail.com	t	\N	Diana Kravchuk	2026-11-12 20:44:02.959	\N	\N	f	user
3	MaRyDi	Admin	\N	2026-12-04 23:13:52.489	marydicandles@gmail.com	t	\N	MaRyDi Admin	2026-12-04 23:13:52.489	\N	\N	f	admin
\.


--
-- Data for Name: customerorder; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.customerorder (id, customerid, total, status, deliveryaddress, createdat, paidat, paymentstatus, stripecheckoutsessionid, stripepaymentintentid, updatedat, deliveryphone, addressline1, addressline2, city, country, email, fulfilmentmethod, fullname, giftrecipientname, isgift, occasion, phone, postcode, shippingcost, shippingservice, shippingweightgrams) FROM stdin;
1	1	7.00	PENDING	\N	2026-10-19 21:50:26.717	\N	PENDING	cs_test_a1XpBY9mFdq6fHA4ct8zgffQUuhrMzvnNCrLueDZVj3w37t2ETZCFeDeKk	\N	2026-10-19 21:50:36.124	\N	\N	\N	\N	GB	\N	\N	\N	\N	f	\N	\N	\N	0.00	\N	\N
2	1	7.00	CONFIRMED	\N	2026-10-19 22:00:45.128	2026-10-19 22:01:47.668	PAID	cs_test_a1ES2mDDLJGiiIzKdEmrupkeeCHZ3xUQp5Frg3ZcQYoKuEUwIQOcMbDP8v	pi_3USOcn96IBxnCcmL0i309Dmb	2026-10-19 22:01:47.669	\N	\N	\N	\N	GB	\N	\N	\N	\N	f	\N	\N	\N	0.00	\N	\N
3	1	7.00	PENDING	\N	2026-10-19 22:10:07.68	\N	PENDING	cs_test_a1fQZOk7GIMQehSh4TYD6xZMI7Gt8UuMHWb4v3k9uQRLwapHiUEIWZzHK7	\N	2026-10-19 22:10:08.316	\N	\N	\N	\N	GB	\N	\N	\N	\N	f	\N	\N	\N	0.00	\N	\N
4	1	7.00	CONFIRMED	18/6 Jamaica Street North Lane, Edinburgh, EH3 6HW, GB	2026-10-19 22:13:12.042	2026-10-19 22:14:14.059	PAID	cs_test_a1DGEMvmepLoHe5rp52kZjiza46XGpJ0DhCWrn8GhHMRpDBLbubJD2hAUL	pi_3USOop96IBxnCcmL13zMrCKc	2026-10-19 22:14:14.06	+447479480658	\N	\N	\N	GB	\N	\N	\N	\N	f	\N	\N	\N	0.00	\N	\N
5	1	127.00	PENDING	\N	2026-10-23 14:22:02.925	\N	PENDING	cs_test_b1bJuOWjUDEr8BtNAdVbhx6gK8fG0QxC2fOK5vikabH36u6PzTAzWOQiHQ	\N	2026-10-23 14:22:03.64	\N	\N	\N	\N	GB	\N	\N	\N	\N	f	\N	\N	\N	0.00	\N	\N
6	1	127.00	PENDING	\N	2026-10-23 14:22:22.954	\N	PENDING	cs_test_b1HgXoKO8RduAWsT6DMqcdfIgtZyMHdnI7PIbViIAfo3xkrKI1lAt18JeA	\N	2026-10-23 14:22:23.462	\N	\N	\N	\N	GB	\N	\N	\N	\N	f	\N	\N	\N	0.00	\N	\N
7	1	167.00	PENDING	\N	2026-11-06 18:50:24.411	\N	PENDING	\N	\N	2026-11-06 18:50:24.411	\N	\N	\N	\N	GB	\N	\N	\N	\N	f	\N	\N	\N	0.00	\N	\N
\.


--
-- Data for Name: orderitem; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orderitem (id, orderid, productid, scentid, quantity, price, customrequest) FROM stdin;
1	1	10	2	1	7.00	lalala
2	2	10	2	1	7.00	lalala
3	3	10	2	1	7.00	lalala
4	4	10	2	1	7.00	lalala
5	5	10	2	1	7.00	lalala
6	5	2	1	4	30.00	kjewhcfkahzo
7	6	10	2	1	7.00	lalala
8	6	2	1	4	30.00	kjewhcfkahzo
9	7	10	2	1	7.00	lalala
10	7	2	1	4	30.00	kjewhcfkahzo
11	7	1	4	1	40.00	\N
\.


--
-- Data for Name: orderitemcolour; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orderitemcolour (orderitemid, colourid) FROM stdin;
1	17
1	14
2	17
2	14
3	17
3	14
4	17
4	14
5	17
5	14
6	13
6	14
7	17
7	14
8	13
8	14
9	17
9	14
10	13
10	14
11	13
11	14
\.


--
-- Data for Name: product; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.product (id, name, description, price, image1, image2, image3, image4, waxtype, width, height, weightgrams, isactive) FROM stdin;
1	Teddy Bear Candle Bouquet	This handcrafted floral candle box is created as a statement piece — where artistry meets calm elegance. Each arrangement is thoughtfully composed using sculpted soy-wax candles shaped as flowers, complemented by soft dried florals and a refined colour palette.	40.00	/images/coverTeddy.jpg	/images/teddyImage1.JPG	/images/teddyImage2.JPG	/images/teddyImage3.JPG	soy	16cm	20cm	\N	t
2	Peony & Rose Candle Bouquet	Handmade floral candle bouquet made from natural plant-based wax, designed as a decorative candle arrangement and unique gift. This luxury candle bouquet features hand-poured flower candles inspired by roses and peonies, perfect for home décor, birthdays, Mother’s Day and special occasions. Each arrangement is carefully handcrafted and thoughtfully composed in soft pastel tones, finished with delicate dried floral accents. As every bouquet is made by hand, slight variations in placement and colour are part of its natural charm.	30.00	/images/coverPeony.JPG	/images/peonyImage1.JPG	/images/peonyImage2.JPG	/images/peonyImage3.JPG	soy	16cm	20cm	\N	t
3	Mini Peonies Candle Bouquet	A delicate mini candle bouquet made with hand-poured soy wax flowers, inspired by tulips and peonies. A charming decorative piece and a thoughtful gift for birthdays, baby showers, Valentine’s Day or simply to add a soft, elegant touch to your home.	20.00	/images/coverMiniPeonies.JPG	/images/miniPeonies1.JPG	/images/miniPeonies2.JPG	/images/miniPeonies3.JPG	soy	12cm	12cm	\N	t
5	Floral Candle Bouquet in Ceramic Vase	A unique handmade candle bouquet made from natural soy wax — a beautiful alternative to fresh flowers that lasts. Each floral candle bouquet is carefully handcrafted using assorted flower candles, thoughtfully arranged with decorative elements in a ceramic vase. Each bouquet is unique and may vary slightly in flower shapes, colours and arrangement, making every piece truly one of a kind.	40.00	/images/ceramic2.JPG	/images/ceramic1.JPG	/images/coverCeramic.JPG	/images/ceramic3.JPG	soy	22cm	22cm	\N	t
6	Teddy Bear Candle Bouquet	This handcrafted floral candle box is created as a statement piece — where artistry meets calm elegance. Each arrangement is thoughtfully composed using sculpted soy-wax candles shaped as flowers, complemented by soft dried florals and a refined colour palette.	40.00	/images/coverTeddyRose.JPG	/images/teddyRose1.JPG	/images/teddyRose2.JPG	/images/teddyRose3.JPG	soy	16cm	20cm	\N	t
7	Teddy Bear Candle Bouquet	This handcrafted floral candle box is created as a statement piece — where artistry meets calm elegance. Each arrangement is thoughtfully composed using sculpted soy-wax candles shaped as flowers, complemented by soft dried florals and a refined colour palette.	40.00	/images/coverHeartTeddy.JPG	/images/heartTeddy1.JPG	/images/heartTeddy2.JPG	/images/teddyRose3.JPG	soy	22cm	22cm	\N	t
8	Handmade Heart in Hands Candle	A sculptural candle designed to make a statement. Perfect as a romantic gift, home décor accent, or Valentine’s Day surprise. Bring warmth, romance, and elegance into your space with this handmade decorative candle. Its sculptural shape make it a perfect statement piece for modern interiors, romantic settings, or special occasions.	10.00	/images/coverHeart.JPG	/images/heart1.JPG	/images/heart2.JPG	/images/heart3.JPG	soy	7.5cm	7.5cm	\N	t
9	Sculptural Heart Candle	A sculptural heart-shaped candle designed to elevate your space. A romantic handmade piece, perfect for gifting or stylish home décor. This handmade heart-shaped sculptural candle is a beautiful accent for modern interiors and thoughtful gifting. With its elegant flowing lines and minimalist design, it works perfectly as home décor, shelf styling, or a romantic gift for special occasions.	10.00	/images/coverSculptHeart.JPG	/images/sculptheart1.JPG	/images/sculptheart2.JPG	/images/sculptheart3.JPG	soy	6.5cm	8cm	\N	t
10	Teddy Bear Candle with Heart	A charming teddy bear candle holding a heart, designed to bring warmth and emotion into your space. A handmade decorative piece, perfect for gifting and home décor. This handmade teddy bear candle with a heart is a sweet and meaningful decorative accent. Its soft sculptural details and playful yet elegant design make it a lovely addition to modern interiors and a thoughtful gift for special moments.	7.00	/images/coverSngTeddy.JPG	/images/sngTeddy1.JPG	/images/sngTeddy2.JPG	/images/sngTeddy3.JPG	soy	6.5cm	5cm	\N	t
11	Handmade Rose Flower Candle Bouquet	A luxury candle bouquet designed to impress. Hand-poured soy wax flower candles arranged in an elegant black gift box — the perfect statement gift for someone special. Created for unforgettable moments, this floral candle bouquet makes a stunning gift for birthdays, weddings, anniversaries, or sophisticated home decor.	20.00	/images/coverRndBox.JPG	/images/rndBox1.JPG	/images/rndBox2.JPG	/images/rndBox3.JPG	soy	12cm	12cm	\N	t
12	Luxury Floral Candle Bouquet	A unique handmade candle bouquet made from natural soy wax — a beautiful alternative to fresh flowers that lasts. Each floral candle bouquet is carefully handcrafted using assorted flower candles, thoughtfully arranged with decorative elements in a ceramic vase. Each bouquet is unique and may vary slightly in flower shapes, colours and arrangement, making every piece truly one of a kind.	30.00	/images/coverBlkBox.JPG	/images/blkBox1.JPG	/images/blkBox2.JPG	/images/blkBox3.JPG	soy	18cm	15cm	\N	t
14	test box	lalalallalallala	10.00	https://res.cloudinary.com/nvfwiihn/image/upload/v1796470940/marydi/products/ronowvm6rpqv9lhsmoxf.jpg	\N	\N	\N	soy/rapse	12	12	150	t
4	Mini Peonies Candle Bouquet	A delicate mini candle bouquet made with hand-poured soy wax flowers, inspired by tulips and peonies. A charming decorative piece and a thoughtful gift for birthdays, baby showers, Valentine’s Day or simply to add a soft, elegant touch to your home.	20.00	/images/coverWhiteMini.JPG	/images/whiteMini1.JPG	/images/whiteMini2.JPG	/images/whiteMini3.JPG	soy	22cm	22cm	\N	t
13	Handmade Scented Soy Wax Candle Bouquet	Not just a candle — a bouquet that never fades. This handmade floral candle bouquet is created to impress, surprise, and stay in memory. Delicate soy wax flowers are carefully hand-poured and arranged in a premium box, finished with a soft satin ribbon for an elegant, romantic look.	40.00	/images/coverAnvrsr.JPG	/images/anvrsr1.JPG	/images/anvrsr2.JPG	/images/anvrsr3.JPG	soy	16cm	20cm	\N	f
\.


--
-- Data for Name: scent; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.scent (id, name) FROM stdin;
1	Sandalwood & Vanilla
2	Peony
3	Jasmine
4	Custom
\.


--
-- Data for Name: session; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.session (id, "expiresAt", token, "createdAt", "updatedAt", "ipAddress", "userAgent", "userId", "impersonatedBy") FROM stdin;
7	2026-11-16 13:03:38.879	wlvo1P3bNxQDyYofDex0gJElk4Qc0ZxQ	2026-11-09 13:03:38.88	2026-11-09 13:03:38.88	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	1	\N
9	2026-11-19 20:44:02.974	Yp0X4vghuDO7G0IkiUvG9G4czq05rwbI	2026-11-12 20:44:02.974	2026-11-12 20:44:02.974	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	2	\N
10	2026-11-19 20:44:49.9	QX2U8NAdXueVYYM5W8HnF3bUNlUqvO31	2026-11-12 20:44:49.9	2026-11-12 20:44:49.9	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Safari/537.36	2	\N
11	2026-11-30 18:19:03.463	KJhIiGjMlq3DwFG4cEzFxxYgGPpLWLOM	2026-11-20 22:38:37.653	2026-11-23 18:19:03.463	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36	2	\N
13	2026-12-12 10:01:38.501	dERF0kXh9SOWtIrgCjFH4pCoxxIAWZMC	2026-12-05 10:01:38.501	2026-12-05 10:01:38.501	0000:0000:0000:0000:0000:0000:0000:0000	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36	3	\N
\.


--
-- Data for Name: verification; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.verification (id, identifier, value, "expiresAt", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Name: CustomerAddress_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public."CustomerAddress_id_seq"', 3, true);


--
-- Name: account_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.account_id_seq', 3, true);


--
-- Name: colour_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.colour_id_seq', 20, true);


--
-- Name: customer_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.customer_id_seq', 3, true);


--
-- Name: customerorder_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.customerorder_id_seq', 7, true);


--
-- Name: orderitem_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orderitem_id_seq', 11, true);


--
-- Name: product_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.product_id_seq', 14, true);


--
-- Name: scent_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.scent_id_seq', 4, true);


--
-- Name: session_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.session_id_seq', 13, true);


--
-- Name: verification_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.verification_id_seq', 3, true);


--
-- Name: CustomerAddress CustomerAddress_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."CustomerAddress"
    ADD CONSTRAINT "CustomerAddress_pkey" PRIMARY KEY (id);


--
-- Name: account account_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT account_pkey PRIMARY KEY (id);


--
-- Name: colour colour_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colour
    ADD CONSTRAINT colour_name_key UNIQUE (name);


--
-- Name: colour colour_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colour
    ADD CONSTRAINT colour_pkey PRIMARY KEY (id);


--
-- Name: customer customer_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customer
    ADD CONSTRAINT customer_pkey PRIMARY KEY (id);


--
-- Name: customerorder customerorder_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customerorder
    ADD CONSTRAINT customerorder_pkey PRIMARY KEY (id);


--
-- Name: orderitem orderitem_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_pkey PRIMARY KEY (id);


--
-- Name: orderitemcolour orderitemcolour_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitemcolour
    ADD CONSTRAINT orderitemcolour_pkey PRIMARY KEY (orderitemid, colourid);


--
-- Name: product product_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.product
    ADD CONSTRAINT product_pkey PRIMARY KEY (id);


--
-- Name: scent scent_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scent
    ADD CONSTRAINT scent_name_key UNIQUE (name);


--
-- Name: scent scent_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.scent
    ADD CONSTRAINT scent_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (id);


--
-- Name: verification verification_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.verification
    ADD CONSTRAINT verification_pkey PRIMARY KEY (id);


--
-- Name: CustomerAddress_customerId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "CustomerAddress_customerId_idx" ON public."CustomerAddress" USING btree ("customerId");


--
-- Name: account_userId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "account_userId_idx" ON public.account USING btree ("userId");


--
-- Name: customer_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX customer_email_key ON public.customer USING btree (email);


--
-- Name: customerorder_stripecheckoutsessionid_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX customerorder_stripecheckoutsessionid_key ON public.customerorder USING btree (stripecheckoutsessionid);


--
-- Name: session_token_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX session_token_key ON public.session USING btree (token);


--
-- Name: session_userId_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX "session_userId_idx" ON public.session USING btree ("userId");


--
-- Name: verification_identifier_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX verification_identifier_idx ON public.verification USING btree (identifier);


--
-- Name: CustomerAddress CustomerAddress_customerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public."CustomerAddress"
    ADD CONSTRAINT "CustomerAddress_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES public.customer(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: account account_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account
    ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.customer(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: customerorder customerorder_customerid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customerorder
    ADD CONSTRAINT customerorder_customerid_fkey FOREIGN KEY (customerid) REFERENCES public.customer(id) ON DELETE SET NULL;


--
-- Name: orderitem orderitem_orderid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_orderid_fkey FOREIGN KEY (orderid) REFERENCES public.customerorder(id);


--
-- Name: orderitem orderitem_productid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_productid_fkey FOREIGN KEY (productid) REFERENCES public.product(id);


--
-- Name: orderitem orderitem_scentid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitem
    ADD CONSTRAINT orderitem_scentid_fkey FOREIGN KEY (scentid) REFERENCES public.scent(id);


--
-- Name: orderitemcolour orderitemcolour_colourid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitemcolour
    ADD CONSTRAINT orderitemcolour_colourid_fkey FOREIGN KEY (colourid) REFERENCES public.colour(id);


--
-- Name: orderitemcolour orderitemcolour_orderitemid_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orderitemcolour
    ADD CONSTRAINT orderitemcolour_orderitemid_fkey FOREIGN KEY (orderitemid) REFERENCES public.orderitem(id);


--
-- Name: session session_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.session
    ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES public.customer(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

\unrestrict enXrfvkNduKXwnJJyrxbUNISZdu0wxso5AK5NQN6tFwOwRNAdoIPhTgyGbrPOI4

