import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("listings/:handle", "routes/listings.$handle.tsx"),
] satisfies RouteConfig;
