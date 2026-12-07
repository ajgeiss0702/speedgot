import {error} from "@sveltejs/kit";

const maxAge = 30 * 24 * 60 * 60e3

export async function GET({ url }) {

    const searchParamsStr = url.searchParams.toString();

    if(!searchParamsStr) throw error(400, "Missing search params");

    const apiResponse = await fetch("https://api.spigotmc.org/simple/0.2/index.php?" + searchParamsStr, {
        headers: {
            "User-Agent": "Mozilla/5.0 (compatible; Speedgot-proxy/1.0.0; +https://speedgot.ajg0702.us) CFNetwork"
        }
    });


    const response = new Response(apiResponse.body);

    if(apiResponse.headers.has("content-type")) {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        response.headers.set("content-type", apiResponse.headers.get("content-type")!)
    }
    if(apiResponse.ok) {
        response.headers.set("cache-control", "public, immutable, max-age=" + maxAge);
    }

    return response;
}