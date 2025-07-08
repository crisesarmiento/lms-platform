// mp.ts
import { MercadoPagoConfig, Preference } from "mercadopago";
import { env } from "@/lib/env";

// Inicializar el cliente de Mercado Pago
export const mercadopago = new MercadoPagoConfig({
  accessToken: env.MP_ACCESS_TOKEN,
  options: { timeout: 5000 },
});

// Función para crear una preferencia de pago
export const createPreference = async (body: any) => {
  const preference = new Preference(mercadopago);
  try {
    const result = await preference.create({ body });
    return result;
  } catch (error) {
    console.error('Error creating preference:', error);
    return null;
  }
};