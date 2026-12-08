import {type Handle} from "@sveltejs/kit";
import {dev} from "$app/environment";
import {limitBots} from "$lib/server/botLimiter";

export const handle: Handle = async ({ event, resolve }) => {
    await limitBots(event);
    const ua = event.request.headers.get("user-agent");

    if(
        !event.isDataRequest &&
        !event.isSubRequest &&
        !event.isRemoteRequest &&
        !event.cookies.get("rr-v") &&
        !ua?.includes("compatible;") &&
        !ua?.includes("+http") &&
        event.platform?.env?.ASSETS
    ) {
        const assetUrl = new URL('/pre', event.url);

        const res = await event.platform.env.ASSETS.fetch(assetUrl)

        return new Response((await res.text())
            .replaceAll("./_app/", "/_app/")
            .replaceAll("base: new URL(\".\", location).pathname.slice(0, -1)", "base: \"/\""), {
            status: 200,
            headers: {
                'content-type': 'text/html; charset=utf-8',
                'cache-control': 'no-store'
            }
        });
    }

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
