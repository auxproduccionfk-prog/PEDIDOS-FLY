"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import {
  ActionCard,
  Avatar,
  Bar,
  Button,
  Card,
  Cards,
  Checkbox,
  Chip,
  ChipRow,
  DataTable,
  Dialog,
  Fab,
  Fields,
  IconButton,
  Kpi,
  Kpis,
  List,
  ListItem,
  Note,
  PasswordField,
  Pill,
  RadioList,
  Segmented,
  Select,
  Stars,
  StarsInput,
  Stepper,
  Switch,
  Tabs,
  TextArea,
  TextField,
  ThemeSwitcher,
  Timeline,
  useSnackbar,
  type ThemeChoice,
} from "@/components/ui";
import { Logo } from "@/components/layout/logo";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`s-${title}`}>
      <div className="sec-h">
        <h2 className="tl" id={`s-${title}`}>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

const ROWS = [
  { id: "1", nombre: "Nora Vega", org: "PACKING S.A.", viandas: 5 },
  { id: "2", nombre: "Mario Paz", org: "CORTEVA", viandas: 3 },
];

export function Catalogo({ initialTheme }: { initialTheme: ThemeChoice }) {
  const snack = useSnackbar();
  const [dlg, setDlg] = useState(false);
  const [blocking, setBlocking] = useState(false);
  const [radio, setRadio] = useState<string | null>("1");
  const [stars, setStars] = useState(0);
  const [step, setStep] = useState("lun");
  const [seg, setSeg] = useState("sem");
  const [chip, setChip] = useState("todas");

  return (
    <div style={{ display: "grid", gap: 8, paddingBottom: 48 }}>
      <p className="bm">
        Catálogo de componentes (solo local y staging). Cambiá el tema para revisar claro y oscuro.
      </p>
      <div className="row">
        <ThemeSwitcher initial={initialTheme} />
      </div>

      <Section title="Marca">
        <div className="row">
          <Logo height={40} />
          <span className="brand-font tl">Montserrat 800</span>
          <Avatar name="Nora Vega" />
          <Avatar name="Mario Paz" size={56} />
        </div>
      </Section>

      <Section title="Tipografía">
        <Card>
          <div className="hl">Headline 28/36</div>
          <div className="tl">Title large 22/28</div>
          <div className="tm">Title medium 16/24</div>
          <div className="ll">Label large 14/20</div>
          <div className="bm">Body medium 14/20</div>
          <div className="bs">Body small 13/18</div>
        </Card>
      </Section>

      <Section title="Botones">
        <div className="row">
          <Button>Relleno</Button>
          <Button variant="tonal">Tonal</Button>
          <Button variant="outlined">Con borde</Button>
          <Button variant="text">Texto</Button>
          <Button variant="danger" icon="delete">
            Eliminar
          </Button>
          <Button icon="add">Con ícono</Button>
          <Button disabled>Deshabilitado</Button>
          <IconButton icon="more_vert" label="Más opciones" />
          <Fab icon="add">Agregar pedido</Fab>
        </div>
      </Section>

      <Section title="Campos">
        <Card>
          <Fields>
            <TextField label="Mail" type="email" defaultValue="nora@ejemplo.com" />
            <Button field icon="search">
              Buscar
            </Button>
          </Fields>
          <Fields>
            <PasswordField label="Contraseña" defaultValue="clave-de-prueba" />
            <TextField label="DNI" help="Solo números" />
          </Fields>
          <Fields>
            <TextField label="Con error" error="Escribí un mail válido" defaultValue="nora@" />
            <Select label="Organización" defaultValue="p">
              <option value="p">PACKING S.A.</option>
              <option value="c">CORTEVA</option>
            </Select>
          </Fields>
          <TextArea label="Comentario" help="Máximo 500 caracteres" />
        </Card>
      </Section>

      <Section title="Controles">
        <Card>
          <Switch title="Incluye postre" hint="Los usuarios pueden elegir postre" defaultChecked />
          <Switch title="Mostrar botón de WhatsApp" />
          <Checkbox label="Leí y acepto los términos y la política de privacidad" />
        </Card>
        <div className="sp" />
        <RadioList
          name="principal"
          legend="Principal del lunes"
          value={radio}
          onChange={setRadio}
          options={[
            { value: "0", label: "No consume" },
            { value: "1", label: "Milanesa de pollo con puré" },
            { value: "2", label: "Tarta de verduras", hint: "Opción 2" },
            { value: "6", label: "Dieta adaptada a patología", disabled: true },
          ]}
        />
      </Section>

      <Section title="Chips, segmentos y pestañas">
        <ChipRow label="Estado">
          {[
            ["todas", "Todas"],
            ["abierto", "Abiertos"],
            ["curso", "En curso"],
          ].map(([v, l]) => (
            <Chip
              key={v}
              pressed={chip === v}
              count={v === "abierto" ? 2 : undefined}
              onClick={() => setChip(v)}
            >
              {l}
            </Chip>
          ))}
        </ChipRow>
        <div className="row">
          <Segmented
            label="Período"
            value={seg}
            onChange={setSeg}
            options={[
              { value: "sem", label: "Semana" },
              { value: "dia", label: "Día" },
            ]}
          />
        </div>
        <Tabs
          items={[
            { value: "a", label: "Semana", content: <p className="bm">Contenido de Semana.</p> },
            {
              value: "b",
              label: "Indicadores del mes",
              content: <p className="bm">Contenido de Indicadores.</p>,
            },
            {
              value: "c",
              label: "Calificaciones",
              content: <p className="bm">Contenido de Calificaciones.</p>,
            },
          ]}
        />
      </Section>

      <Section title="Tarjetas y listas">
        <Cards>
          <Card>Tarjeta común</Card>
          <Card variant="elevated">Tarjeta elevada</Card>
          <Card variant="filled">Tarjeta rellena</Card>
          <Card variant="primary">Tarjeta primaria</Card>
        </Cards>
        <div className="sp" />
        <Cards>
          <ActionCard
            icon="star"
            title="Calificar"
            description="3 pendientes"
            badge={<Pill tone="err">3</Pill>}
          />
          <ActionCard icon="person" title="Mi perfil" description="Foto, contraseña y datos" />
        </Cards>
        <div className="sp" />
        <List>
          <ListItem
            leading={<Avatar name="Nora Vega" />}
            title="Nora Vega"
            subtitle="nora@ejemplo.com"
            trailing={
              <Pill tone="ok" icon="check">
                Activa
              </Pill>
            }
          />
          <ListItem
            leading={<Avatar name="Mario Paz" />}
            title="Mario Paz"
            subtitle="mario@ejemplo.com"
            trailing={<Pill tone="warn">Licencia</Pill>}
          />
        </List>
      </Section>

      <Section title="Etiquetas y avisos">
        <div className="row">
          <Pill>Neutral</Pill>
          <Pill tone="ok" icon="check">
            OK
          </Pill>
          <Pill tone="warn">Atención</Pill>
          <Pill tone="err">Error</Pill>
          <Pill tone="pri">Principal</Pill>
        </div>
        <div className="sp" />
        <div style={{ display: "grid", gap: 8 }}>
          <Note tone="warn">Cada día se cierra a las 11:00 del día anterior.</Note>
          <Note tone="ok">Guardamos tu pedido.</Note>
          <Note tone="err">El pedido de este día ya cerró.</Note>
          <Note tone="info" icon="lock">
            Semana cerrada: se puede ver y descargar, pero no modificar.
          </Note>
        </div>
      </Section>

      <Section title="Indicadores">
        <Kpis>
          <Kpi value="128" label="viandas" />
          <Kpi value="42" label="usuarios que pidieron" />
          <Kpi value="5" label="platos distintos" />
          <Kpi value={<Stars value={4.5} />} label="calificación promedio · 4,5" />
        </Kpis>
        <div className="sp" />
        <Card>
          <div className="bm">PACKING S.A. · 80 de 100 viandas</div>
          <Bar value={80} label="Límite de viandas de PACKING" />
        </Card>
      </Section>

      <Section title="Estrellas">
        <div className="row">
          <Stars value={4.5} votes={12} />
          <Stars value={3.2} />
          <StarsInput value={stars} onChange={setStars} />
        </div>
      </Section>

      <Section title="Pasos por día">
        <Stepper
          current={step}
          onSelect={setStep}
          steps={[
            { id: "lun", title: "Lun 14", subtitle: "Abierto", done: true },
            { id: "mar", title: "Mar 15", subtitle: "Solo 1 menú" },
            { id: "mie", title: "Mié 16", subtitle: "Cerrado", off: true },
            { id: "conf", title: "Confirmar", subtitle: "Resumen" },
          ]}
        />
      </Section>

      <Section title="Tabla (en celular se apila)">
        <Card>
          <DataTable
            caption="Pedidos de ejemplo"
            rows={ROWS}
            rowKey={(r) => r.id}
            columns={[
              { key: "n", header: "Nombre", render: (r) => r.nombre },
              { key: "o", header: "Organización", render: (r) => r.org },
              { key: "v", header: "Viandas", numeric: true, render: (r) => r.viandas },
            ]}
          />
        </Card>
      </Section>

      <Section title="Línea de tiempo">
        <Timeline
          days={[
            {
              label: "Hoy",
              entries: [
                { id: 1, who: "Nora Vega", text: "Pidió Milanesa para el lunes" },
                {
                  id: 2,
                  who: "Admin Fly Kitchen",
                  text: "Cambió el horario límite de PACKING a las 11:00",
                },
              ],
            },
          ]}
        />
      </Section>

      <Section title="Diálogos y snackbar">
        <div className="row">
          <Button variant="tonal" onClick={() => setDlg(true)}>
            Diálogo
          </Button>
          <Button variant="tonal" onClick={() => setBlocking(true)}>
            Diálogo bloqueante
          </Button>
          <Button variant="outlined" onClick={() => snack("Pedido guardado")}>
            Snackbar
          </Button>
        </div>
        <Dialog
          open={dlg}
          onOpenChange={setDlg}
          title="¿Eliminar el pedido?"
          actions={
            <>
              <Button variant="text" onClick={() => setDlg(false)}>
                Cancelar
              </Button>
              <Button variant="danger" onClick={() => setDlg(false)}>
                Eliminar
              </Button>
            </>
          }
        >
          <p className="bm">Esta acción no se puede deshacer.</p>
        </Dialog>
        <Dialog
          open={blocking}
          title="Antes de empezar"
          blocking
          actions={
            <>
              <Button variant="text" onClick={() => setBlocking(false)}>
                Salir
              </Button>
              <Button onClick={() => setBlocking(false)}>Aceptar</Button>
            </>
          }
        >
          <p className="bm">Este diálogo no se cierra con Esc ni tocando afuera.</p>
        </Dialog>
      </Section>
    </div>
  );
}
