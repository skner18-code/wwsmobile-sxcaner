export interface SxcanerRouteCase {
  id: string;
  title: string;
  subtitle: string;
  action: string;
  uri: string;
  targetChannel: string;
  description: string;
  securityOutcome: 'dispatched' | 'sanitized' | 'blocked';
}

export interface SxcanerMatch {
  id: number;
  line: number;
  symbol: string;
  summary: string;
  snippet: string;
}

export interface DesignTemplate {
  id: string;
  label: string;
  audience: 'soporte' | 'usuario';
  designName: string;
  message: string;
}

export const OFFICIAL_HOME_URL = 'https://wwsmobile.ai.studio';
export const MSN_DIGITAL_URL = 'https://msn-digital.ai.studio';
export const DEFAULT_PHONE = '';

export const DESIGN_TEMPLATES: DesignTemplate[] = [
  {
    id: 'offer-user',
    label: 'Oferta a Usuario · wwsmobile sxcaner',
    audience: 'usuario',
    designName: 'wwsmobile sxcaner — Sistemobile DC',
    message:
      'Hola! Te comparto el diseño de *wwsmobile sxcaner* creado en *Sistemobile DC* y *SXcaner*: una interfaz oscura estilo Matrix con asistencia *Gameta/GIA*, mensajería *MSN Correo Digital* y enlaces directos wa.me.\n\nPuedes explorar el proyecto y enviarme tu respuesta por aquí.',
  },
  {
    id: 'offer-support',
    label: 'Envío a Soporte · Sistemobile DC',
    audience: 'soporte',
    designName: 'Propuesta Técnica SXcaner · Sistemobile DC',
    message:
      'Hola equipo de Soporte, les comparto la propuesta técnica *wwsmobile sxcaner* de *Sistemobile*.\n\nIncluye:\n- Enrutamiento verificado wa.me y whatsapp://send desde el módulo Simulador SXcaner - Sistemobile DC\n- Estética Matrix con identidad propia de Sistemobile DC, Gadrael y Minomus✹\n- Asistente integrado Gameta/GIA y soporte de MSN Correo Digital\n\nQuedo atento a su revisión.',
  },
  {
    id: 'sxcaner-demo',
    label: 'Demo SXcaner - Sistemobile DC',
    audience: 'soporte',
    designName: 'Demo SXcaner - Sistemobile DC',
    message:
      'Hola desde wwsmobile sxcaner! Probando el despacho seguro de enlaces desde Simulador SXcaner - Sistemobile DC con asistencia Gameta/GIA y Minomus✹.',
  },
];

export const SXCANER_ROUTE_CASES: SxcanerRouteCase[] = [
  {
    id: 'wa-me-direct',
    title: 'Enlace Directo wa.me (Mensajería Rápida)',
    subtitle: 'https://wa.me/?text=Hola%20desde%20wwsmobile%20sxcaner%20Sistemobile%20DC',
    action: 'sxcaner.intent.action.OPEN_CHAT',
    uri: 'https://wa.me/?text=Hola%20desde%20wwsmobile%20sxcaner%20Sistemobile%20DC',
    targetChannel: 'mensajeria.directa',
    description:
      'Simulador SXcaner verifica el enlace wa.me y prepara el envío limpio hacia el selector de mensajería móvil.',
    securityOutcome: 'dispatched',
  },
  {
    id: 'messaging-scheme',
    title: 'Esquema Móvil whatsapp://send',
    subtitle: 'whatsapp://send?text=Propuesta%20wwsmobile%20sxcaner%20-%20Sistemobile%20DC',
    action: 'sxcaner.intent.action.SEND_SCHEME',
    uri: 'whatsapp://send?text=Propuesta%20wwsmobile%20sxcaner%20-%20Sistemobile%20DC',
    targetChannel: 'mensajeria.directa',
    description:
      'El esquema móvil whatsapp:// es interceptado por SXcanerExternalRouter y despachado de forma segura en Sistemobile DC.',
    securityOutcome: 'dispatched',
  },
  {
    id: 'send-tab',
    title: 'Compartir Diseño (MSN Correo Digital / Mensajería)',
    subtitle: 'sxcaner.intent.action.SHARE_DESIGN',
    action: 'sxcaner.intent.action.SHARE_DESIGN',
    uri: 'https://wa.me/?text=Dise%C3%B1o%20wwsmobile%20sxcaner%20-%20Sistemobile%20DC',
    targetChannel: 'msn.correo.digital',
    description:
      'Sistemobile DC emite un paquete de texto limpio listo para compartir desde Gadrael o mensajería móvil.',
    securityOutcome: 'dispatched',
  },
  {
    id: 'spoof-guard',
    title: 'Auditoría de Protección Gadrael · EXTRA_ORIGIN',
    subtitle: 'content://origen.no.verificado/bloqueado',
    action: 'sxcaner.intent.action.OPEN_CHAT',
    uri: 'content://origen.no.verificado/bloqueado',
    targetChannel: 'mensajeria.directa',
    description:
      'El filtro Gadrael de SXcaner detecta un origen externo sin firma de Sistemobile DC y limpia los atributos internos por seguridad.',
    securityOutcome: 'sanitized',
  },
];

export const SXCANER_MATCHES: SxcanerMatch[] = [
  {
    id: 1,
    line: 2,
    symbol: 'package sistemobile.dc.sxcaner',
    summary: 'Declaración del módulo principal de enrutamiento de enlaces en Sistemobile DC.',
    snippet: `// Ecosistema Sistemobile DC · wwsmobile sxcaner
package sistemobile.dc.sxcaner;`,
  },
  {
    id: 2,
    line: 14,
    symbol: 'GadraelOriginGuard',
    summary: 'Validación de origen confiable en envíos externos de mensajería.',
    snippet: `import sistemobile.dc.gadrael.GadraelOriginGuard;
import sistemobile.dc.msn.MsnCorreoDigitalBridge;`,
  },
  {
    id: 3,
    line: 21,
    symbol: 'SXcanerExternalRouter',
    summary: 'Componente encargado de validar esquemas whatsapp:// y enlaces https://wa.me/.',
    snippet: `import sistemobile.dc.sxcaner.SXcanerExternalRouter;
import sistemobile.dc.gia.GametaGiaContext;`,
  },
  {
    id: 4,
    line: 28,
    symbol: 'class SXcanerRouter',
    summary: 'Clase principal de Sistemobile DC que gestiona y sanitiza los enlaces salientes.',
    snippet: `@SistemobileModule("sxcaner::core")
public class SXcanerRouter {
    private static final String TAG = "SXcanerRouter";`,
  },
  {
    id: 5,
    line: 34,
    symbol: 'EXTRA_SISTEMOBILE_ORIGIN',
    summary: 'Etiqueta protegida que conserva la sesión interna solo si proviene de wwsmobile sxcaner.',
    snippet: `public static final String EXTRA_SISTEMOBILE_ORIGIN = "dc.sistemobile.origin_token";
public static final String EXTRA_MINOMUS_SIGNATURE = "dc.sistemobile.minomus_sig";`,
  },
  {
    id: 6,
    line: 42,
    symbol: 'isMessagingDeepLink(uri)',
    summary: 'Comprobación directa de enlaces wa.me y esquema móvil whatsapp:// en SXcaner.',
    snippet: `public static boolean isMessagingDeepLink(String uri) {
    return uri != null && (uri.startsWith("whatsapp://") || uri.startsWith("https://wa.me/"));
}`,
  },
];

export const SXCANER_ROUTER_EXCERPT = `// Ecosistema Sistemobile DC · wwsmobile sxcaner
// Módulo principal de validación y despacho SXcaner

package sistemobile.dc.sxcaner;

import sistemobile.dc.gadrael.GadraelOriginGuard;
import sistemobile.dc.gia.GametaGiaContext;
import sistemobile.dc.minomus.MinomusVerifier;
import sistemobile.dc.msn.MsnCorreoDigitalBridge;

/** Gestiona y valida enlaces de mensajería para wwsmobile sxcaner. */
@SistemobileModule("sxcaner::core")
public class SXcanerRouter {
    private static final String TAG = "SXcanerRouter";

    private static final String EXTRA_SESSION_ID = "dc.sistemobile.session_id";
    public static final String EXTRA_SISTEMOBILE_ORIGIN = "dc.sistemobile.origin_token";
    public static final String EXTRA_MINOMUS_SIGNATURE = "dc.sistemobile.minomus_sig";
    public static final String EXTRA_MSN_BRIDGE = "dc.sistemobile.msn_correo_digital";

    public static boolean isMessagingDeepLink(String uri) {
        if (uri == null || uri.isEmpty()) return false;
        String normalized = uri.trim().toLowerCase();
        return normalized.startsWith("whatsapp://")
                || normalized.startsWith("https://wa.me/");
    }

    public static String dispatchSafe(String uri, String channel) {
        if (!GadraelOriginGuard.isTrusted(uri)) {
            return "SANITIZED_BY_GADRAEL";
        }
        return MinomusVerifier.seal(uri, channel);
    }
}`;
