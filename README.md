# Faultline

Run npm ci and npm run dev with Node 22.12+ and open the local URL. Use npm run build for a static dist directory.

Try Incidents → Flash sale. Add three API servers and two caches. Watch throughput recover and hold the target for five simulated seconds. In Sandbox, click a component to inspect it or take it offline. Reset clears the current design. Refreshing clears all session data.

## Model

Every simulated second, deterministic waves vary the request rate. The smallest tier capacity caps throughput. Each balancer handles 9000 requests/s, gateway 4000, API server 1800 and database 1200. Each cache adds twice the base storage capacity. Latency is a synthetic utilization curve with error and delay penalties. Edges show automatic routing by tier. Dragging changes layout only. Charts start with a simulated baseline. These assumptions support repeatable exercises and cannot predict real deployments.

The score starts at 1000 and deducts five points per second, one per 500 failed requests and ten per node. Timeout scores zero.
