import connectPrintful from "./platforms/connect-printful";
import connectPrintify from "./platforms/connect-printify";
import connectSnipcart from "./platforms/connect-snipcart";

// @NOTE: final responses must be 200 OK, otherwise they'll assume webhook is broken and block it temporarily
export async function onRequest(eventContext) 
{
    const platforms = {
        printify: connectPrintify(),
        printful: connectPrintful()
    }

    const store = connectSnipcart(platforms);

    const consumed = await store.onRequest(eventContext);
    if(!consumed) { store.resultLogger.log("Nothing happened."); }
    return store.getResponse();
}