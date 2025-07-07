// Step 1: Import the parts of the module you want to use
import { MercadoPagoConfig, Preference } from "mercadopago";
import { env } from "@/lib/env";

// Step 2: Initialize the client object
export const client = new MercadoPagoConfig({
	accessToken: env.MP_ACCESS_TOKEN,
	options: { timeout: 5000 },
});

export const preference = new Preference(client);