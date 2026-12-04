# Noveka CRM & Radar B2B (Colombia)

Plataforma interna de prospección comercial B2B en tiempo real construida con **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS** (estética **Noveka Liquid Glass**), **Supabase Auth + Realtime** y **Webhook n8n**.

## Inicio Rápido

1. Configura tu clave pública de Supabase en `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xfuockekqduaxnqqfmlc.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_supabase_anon_key_aqui
   NEXT_PUBLIC_N8N_WEBHOOK_URL=https://n8n-with-ai-assistant-yrxg.srv1263528.hstgr.cloud/webhook/noveka-radar-trigger
   ```
   *(También puedes pegar la `ANON_KEY` directamente desde la pantalla de acceso o usar el botón **Explorar Demo** para previsualizar toda la interfaz al instante).*

2. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

3. Abre `http://localhost:3000` en tu navegador.
