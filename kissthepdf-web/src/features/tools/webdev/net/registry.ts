import type { ToolLoaders } from "../../types";

/** Tool id → lazy component import for webdev/net. */
export const netLoaders: ToolLoaders = {
  "subnet-calculator": () => import("./SubnetCalculator"),
  "ipv6-calculator": () => import("./Ipv6Calculator"),
  "ip-address-converter": () => import("./IpAddressConverter"),
  "chmod-calculator": () => import("./ChmodCalculator"),
};
