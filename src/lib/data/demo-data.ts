/**
 * Datos de ejemplo (modo demostración), basados en la maqueta. Las semanas se calculan a
 * partir de hoy. Se reemplaza por Supabase detrás de `repo.ts` sin tocar las pantallas.
 */
import { addDays, isoDate, mondayOf } from "@/lib/format/dates";
import type {
  AppSettings,
  Claim,
  Diet,
  MenuDay,
  Order,
  Organization,
  Profile,
  Rating,
  Role,
} from "./types";

export const DEMO_PASSWORD = "demo1234";

const MAINS: string[][] = [
  [
    "Bifes a la mediterránea con arroz y perejil",
    "Pollo al curry con arroz",
    "Cerdo al horno con salsa criolla y vegetales asados",
    "Salteado de vegetales y fideos",
    "Ensalada de arroz, zanahoria, choclo, pimientos, aceitunas y queso",
  ],
  ["Carne asada con vegetales y puré de calabaza", "Strudel de espinaca"],
  [
    "Pata muslo a la provenzal con vegetales doré",
    "Pastel de calabacín y pollo",
    "Sándwich de milanesa",
    "Tarta caprese con ensalada",
    "Ensalada de tomate, hojas verdes, huevo, queso y arvejas",
  ],
  [
    "Carne al horno con salsa criollita y papas",
    "Cazuela de pollo con papas",
    "Tarta criolla",
    "Bomba de papa con vegetales cocidos",
    "Ensalada de arroz con semillas, choclo, huevo y queso",
  ],
  [
    "Albóndigas al tomate con arroz parmesano",
    "Hamburguesa de pollo con vegetales salteados",
    "Milanesa de cerdo a la napolitana con puré de batata",
    "Budín de zapallitos con arroz y hierbas",
    "Ensalada de pasta, rúcula, queso, tomate y huevo",
  ],
  ["Costeleta de cerdo a la riojana con papas rústicas", "Milhojas de papa y queso"],
  [
    "Pollo al horno con papas y batatas",
    "Ravioles de verdura con salsa bolognesa",
    "Ensalada completa con huevo y queso",
  ],
];
const DESSERTS = [
  "Bizcochuelo glaseado de limón",
  "Pionono con dulce de leche",
  "Tres leches de café",
  "Cheesecake de Oreo",
  "Queso y dulce",
  "Lemon pie",
  "Flan casero",
];

const ORG_DEFS: Array<Omit<Organization, "id">> = [
  {
    name: "DEMO - Versión de prueba",
    active: true,
    serviceDays: [true, true, true, true, true, true, true],
    hasDessert: true,
    dietPathology: true,
    dietGlutenFree: true,
    cutoffTime: "12:00",
    cutoffDay: "previous",
    lateWindow: { until: "15:00", mode: "surprise" },
    weeklyLimit: null,
  },
  {
    name: "PACKING S.A. - Córdoba",
    active: true,
    serviceDays: [true, true, true, true, true, false, false],
    hasDessert: true,
    dietPathology: true,
    dietGlutenFree: true,
    cutoffTime: "11:00",
    cutoffDay: "previous",
    lateWindow: null,
    weeklyLimit: 400,
  },
  {
    name: "CORTEVA AGRISCIENCE - Córdoba",
    active: true,
    serviceDays: [true, true, true, true, true, true, true],
    hasDessert: true,
    dietPathology: false,
    dietGlutenFree: true,
    cutoffTime: "12:00",
    cutoffDay: "previous",
    lateWindow: null,
    weeklyLimit: null,
  },
  {
    name: "ANJOR S.A. - Córdoba",
    active: true,
    serviceDays: [true, true, true, true, true, true, false],
    hasDessert: false,
    dietPathology: true,
    dietGlutenFree: false,
    cutoffTime: "10:00",
    cutoffDay: "previous",
    lateWindow: null,
    weeklyLimit: 250,
  },
];
const SLUGS = ["demo", "packing", "corteva", "anjor"];
const NAMES: string[][] = [
  [
    "Laura Gómez",
    "Martín Ríos",
    "Sofía Pereyra",
    "Diego Funes",
    "Carla Medina",
    "Julián Ortiz",
    "Valeria Sosa",
    "Pablo Acosta",
  ],
  ["Lucía Bravo", "Andrés Molina", "Paula Herrera", "Marcos Díaz", "Rocío Luna", "Gabriel Torres"],
  [
    "Ramiro Paz",
    "Tomás Gil",
    "Florencia Ruiz",
    "Nicolás Vera",
    "Agustina Rey",
    "Federico Sanz",
    "Camila Ibarra",
  ],
  ["Inés Correa", "Nora Vega", "Bruno Castro", "Lorena Páez"],
];

const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, ".");

export type DemoDb = {
  orgs: Organization[];
  profiles: Profile[];
  /** orgId -> fecha -> día de menú */
  menus: Map<string, Map<string, MenuDay>>;
  orders: Order[];
  ratings: Rating[];
  claims: Claim[];
  settings: AppSettings;
  seq: number;
};

export function buildDemoDb(now: Date = new Date()): DemoDb {
  const today = isoDate(now);
  const monday = mondayOf(today);
  const orgs: Organization[] = ORG_DEFS.map((o, i) => ({ ...o, id: `org-${SLUGS[i]}` }));
  const profiles: Profile[] = [];

  let k = 0;
  NAMES.forEach((list, o) =>
    list.forEach((name, i) => {
      k += 1;
      const role: Role = i === 1 ? "hr" : "user";
      const diet: Diet = i === 3 ? "gluten_free" : i === 5 && o === 2 ? "pathology" : "general";
      profiles.push({
        id: `u-${k}`,
        organizationId: orgs[o].id,
        role,
        fullName: name,
        email: `${slug(name)}@${SLUGS[o]}.com.ar`,
        dni: String(28000000 + ((k * 137911) % 9000000)).padStart(8, "0"),
        diet,
        onLeave: o === 0 && i === 7,
        active: true,
        termsAcceptedAt: o === 0 && i === 0 ? null : "2026-11-24",
        photoUrl: null,
        deletionRequestedAt: null,
        passwordChangedLabel: "Cambiada hace 2 meses",
      });
    }),
  );
  ["Equipo Flykitchen", "Ana Ruiz", "Diego Paz"].forEach((name, i) =>
    profiles.push({
      id: `admin-${i + 1}`,
      organizationId: null,
      role: "admin",
      fullName: name,
      email: `${["equipo", "ana", "diego"][i]}@flykitchen.com.ar`,
      dni: null,
      diet: "general",
      onLeave: false,
      active: true,
      termsAcceptedAt: "2026-10-15",
      photoUrl: null,
      deletionRequestedAt: null,
      passwordChangedLabel: "Cambiada hace 2 meses",
    }),
  );

  // Menús: semana anterior, actual y siguiente, para cada organización
  const menus = new Map<string, Map<string, MenuDay>>();
  orgs.forEach((org, oi) => {
    const byDate = new Map<string, MenuDay>();
    for (let w = -1; w <= 1; w++) {
      for (let d = 0; d < 7; d++) {
        const date = addDays(monday, w * 7 + d);
        const mains = [...MAINS[d]];
        if (oi === 2 && d === 4) mains[2] = "Wok de carne y vegetales";
        byDate.set(date, {
          date,
          hasService: org.serviceDays[d] && !(oi === 1 && d === 1),
          isHoliday: d === 1,
          holidayName: d === 1 ? "Día de prueba" : undefined,
          mains,
          desserts: org.hasDessert ? [DESSERTS[d], "Fruta de estación"] : [],
        });
      }
    }
    menus.set(org.id, byDate);
  });

  // Pedidos de la semana anterior y la actual
  const orders: Order[] = [];
  let seq = 1;
  profiles
    .filter((p) => p.role !== "admin" && !p.onLeave)
    .sort((a, b) => a.email.localeCompare(b.email))
    .forEach((p, idx) => {
      const kk = idx + 1;
      const org = orgs.find((o) => o.id === p.organizationId)!;
      for (let w = -1; w <= 0; w++) {
        for (let d = 0; d < 7; d++) {
          if ((kk + d) % 4 === 0 || (d === 6 && kk % 2 === 1)) continue;
          const date = addDays(monday, w * 7 + d);
          const day = menus.get(org.id)!.get(date);
          if (!day || !day.hasService) continue;
          const pos = ((kk + d) % day.mains.length) + 1;
          const dpos = (kk % 2) + 1;
          const created = new Date(`${addDays(date, -2)}T13:00:00Z`).toISOString();
          orders.push({
            id: `o-${seq++}`,
            organizationId: org.id,
            userId: p.id,
            serviceDate: date,
            mainChoice: "option",
            mainPosition: pos,
            mainName: day.mains[pos - 1],
            dessertPosition: org.hasDessert ? dpos : null,
            dessertName: org.hasDessert ? day.desserts[dpos - 1] : null,
            cancelledAt: null,
            events: [
              { event: "created", at: created, actorName: p.fullName, detail: "Pedido" },
              ...((kk + d) % 7 === 3
                ? [
                    {
                      event: "modified" as const,
                      at: new Date(`${addDays(date, -1)}T12:00:00Z`).toISOString(),
                      actorName: p.fullName,
                      detail: "Cambió el plato",
                    },
                  ]
                : []),
            ],
          });
        }
      }
    });

  // Calificaciones y reclamos sobre pedidos ya servidos (sin tocar los de Laura, para que tenga pendientes)
  const served = orders
    .filter((o) => o.serviceDate < today && o.userId !== "u-1")
    .sort((a, b) => a.id.localeCompare(b.id, "es", { numeric: true }));
  const stars = [5, 3, 5, 4, 4];
  const comments = [
    "Muy rica y llegó caliente.",
    "Le faltó sal y la porción fue chica.",
    "El mejor de la semana.",
    "Buena, la masa un poco seca.",
    null,
  ];
  const ratings: Rating[] = served.slice(0, 10).map((o, i) => ({
    orderId: o.id,
    userId: o.userId,
    stars: stars[i % 5],
    comment: comments[i % 5],
    at: new Date(`${addDays(o.serviceDate, 0)}T20:00:00Z`).toISOString(),
  }));
  const claimed = served.slice(10, 13);
  const claims: Claim[] = claimed.map((o, i) => ({
    id: `c-${i + 1}`,
    orderId: o.id,
    userId: o.userId,
    organizationId: o.organizationId,
    reason: (["bad_condition", "missing", "late"] as const)[i],
    description: [
      "La vianda llegó fría y el puré estaba aguado.",
      "No vino el postre.",
      "Llegó 13:20.",
    ][i],
    status: (["in_progress", "open", "resolved"] as const)[i],
    response:
      i === 2 ? "Pedimos disculpas: hubo un corte en la ruta. Ya ajustamos el recorrido." : null,
    createdAt: new Date(now.getTime() - (i + 1) * 86400000).toISOString(),
  }));

  return {
    orgs,
    profiles,
    menus,
    orders,
    ratings,
    claims,
    settings: {
      whatsappNumber: "+54 9 351 000-0000",
      whatsappIsSample: true,
      whatsappMessage: "Hola, tengo una consulta sobre mi pedido.",
      whatsappEnabled: true,
    },
    seq,
  };
}
