
REVOKE ALL ON FUNCTION public.seed_dense_hotels(integer, integer, double precision, double precision, double precision) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.seed_dense_hotels(integer, integer, double precision, double precision, double precision) FROM anon;
REVOKE ALL ON FUNCTION public.seed_dense_hotels(integer, integer, double precision, double precision, double precision) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.seed_dense_hotels(integer, integer, double precision, double precision, double precision) TO service_role;
