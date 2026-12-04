import {type Handle} from "@sveltejs/kit";
import {dev} from "$app/environment";
import {limitBots} from "$lib/server/botLimiter";

export const handle: Handle = async ({ event, resolve }) => {
    await limitBots(event);
    const ua = event.request.headers.get("user-agent");
    const asn: number | undefined = event.platform?.cf?.asn;

    const response = await resolve(event);

    const pagesRequests = event.platform?.env?.PAGES_REQUESTS;
    // only records requests with the host header to be sure theyre not internal requests
    if(pagesRequests && event.request.headers.has("host")) pagesRequests.writeDataPoint({
        blobs: [
            "speedgot",
            event.url.pathname,
            ua,
            response.status + "",
            event.route.id,
            event.request.headers.get("host"),
            asn + ""
        ],
        doubles: [],
        indexes: ["speedgot"]
    });
    if(!pagesRequests && !dev) console.warn("Missing pages requests object!")

    return response;
}
