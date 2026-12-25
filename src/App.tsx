import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router";
import {
  authenticationManager,
  type SesionActual,
} from "@/authentication/manager/authenticationManager";
import PageLogin from "@/authentication/page/PageLogin";
import PageSolicitud from "@/authentication/page/PageSolicitud";
import PageMarco from "@/marco/page/PageMarco";
import TemplateSinConexion from "@/marco/templates/TemplateSinConexion";
import { hayConexion } from "@/shared/api/supabase";
import { Red } from "@/shared/components/Red";
import { ProveedorTostada } from "@/shared/components/Tostada";
import { useCarga } from "@/shared/hooks/useCarga";
import {
  SesionContext,
  useSesion,
  type Sesion,
} from "@/shared/hooks/useSesion";
import TemplateCarga from "@/shared/templates/TemplateCarga";
import TemplateNoEncontrado from "@/shared/templates/TemplateNoEncontrado";
import type { Rol } from "@/shared/tipos";
import { useUso } from "@/uso/hooks/useUso";

/* Cada página se descarga recién cuando se abre. */
const PagePanel = lazy(() => import("@/panel/page/PagePanel"));
const PageCursos = lazy(() => import("@/cursos/page/PageCursos"));
const PageCurso = lazy(() => import("@/cursos/page/PageCurso"));
const PageSeguimiento = lazy(() => import("@/cursos/page/PageSeguimiento"));
const PageNotasCurso = lazy(() => import("@/cursos/page/PageNotasCurso"));
const PageSesion = lazy(() => import("@/sesiones/page/PageSesion"));
const PageTarea = lazy(() => import("@/tareas/page/PageTarea"));
const PageTutor = lazy(() => import("@/tutor/page/PageTutor"));
const PageLectura = lazy(() => import("@/lectura/page/PageLectura"));
const PagePractica = lazy(() => import("@/lectura/page/PagePractica"));
const PageAyuda = lazy(() => import("@/ayuda/page/PageAyuda"));
const PageAyudaTema = lazy(() => import("@/tutor/page/PageAyudaTema"));
const PagePracticaTema = lazy(
  () => import("@/tutor/page/PagePracticaTema"),
);
const PageRecursos = lazy(() => import("@/recursos/page/PageRecursos"));
const PageRecurso = lazy(() => import("@/recursos/page/PageRecurso"));
const PageCalificacion = lazy(
  () => import("@/calificaciones/page/PageCalificacion"),
);
const PageHorario = lazy(() => import("@/horario/page/PageHorario"));
const PageAvisos = lazy(() => import("@/avisos/page/PageAvisos"));
const PageMensajes = lazy(() => import("@/avisos/page/PageMensajes"));
const PageColegio = lazy(() => import("@/colegio/page/PageColegio"));
const PageAccesos = lazy(() => import("@/accesos/page/PageAccesos"));
const PagePerfil = lazy(() => import("@/perfil/page/PagePerfil"));
/* Muestra todos los templates sin datos reales. No existe en la web publicada. */
const Plantillas = import.meta.env.DEV
  ? lazy(() => import("./plantillas"))
  : null;

/* El permiso de verdad lo da la base de datos. Esto solo evita mostrar páginas vacías. */
function Solo({ roles, children }: { roles: Rol[]; children: ReactNode }) {
  return roles.includes(useSesion().perfil.rol) ? (
    children
  ) : (
    <TemplateNoEncontrado />
  );
}
function AEntrar() {
  const { pathname } = useLocation();
  return <Navigate to="/entrar" replace state={{ desde: pathname }} />;
}
const Privadas = (
  <>
    <Route element={<PageMarco />}>
      <Route index element={<PagePanel />} />
      <Route path="cursos" element={<PageCursos />} />
      <Route path="curso/:cursoId" element={<PageCurso />} />
      <Route
        path="curso/:cursoId/seguimiento"
        element={
          <Solo roles={["docente", "director"]}>
            <PageSeguimiento />
          </Solo>
        }
      />
      <Route
        path="curso/:cursoId/notas"
        element={
          <Solo roles={["alumno", "padre"]}>
            <PageNotasCurso />
          </Solo>
        }
      />
      <Route path="curso/:cursoId/sesion/:semana" element={<PageSesion />} />
      <Route
        path="curso/:cursoId/sesion/:semana/practica"
        element={<PagePractica />}
      />
      <Route path="tarea/:tareaId" element={<PageTarea />} />
      <Route path="tarea/:tareaId/ayuda/:n" element={<PageAyuda />} />
      <Route
        path="calificacion/:calificacionId"
        element={<PageCalificacion />}
      />
      <Route
        path="recursos"
        element={
          <Solo roles={["docente"]}>
            <PageRecursos />
          </Solo>
        }
      />
      <Route
        path="recurso/:recursoId"
        element={
          <Solo roles={["docente"]}>
            <PageRecurso />
          </Solo>
        }
      />
      <Route path="horario" element={<PageHorario />} />
      <Route path="avisos" element={<PageAvisos />} />
      <Route
        path="mensajes"
        element={
          <Solo roles={["docente", "director"]}>
            <PageMensajes />
          </Solo>
        }
      />
      <Route
        path="colegio"
        element={
          <Solo roles={["director"]}>
            <PageColegio />
          </Solo>
        }
      />
      <Route
        path="accesos"
        element={
          <Solo roles={["director"]}>
            <PageAccesos />
          </Solo>
        }
      />
      <Route path="perfil" element={<PagePerfil />} />
      <Route path="*" element={<TemplateNoEncontrado />} />
    </Route>
    <Route path="tarea/:tareaId/tutor" element={<PageTutor />} />
    <Route path="tarea/:tareaId/lectura" element={<PageLectura />} />
    <Route
      path="tarea/:tareaId/ayuda/:n/ejemplos"
      element={<PageAyudaTema />}
    />
    <Route
      path="curso/:cursoId/sesion/:semana/practica/:tema"
      element={<PagePracticaTema />}
    />
  </>
);

function ConSesion({
  inicial,
  alSalir,
  children,
}: {
  inicial: SesionActual;
  alSalir: () => Promise<void>;
  children: ReactNode;
}) {
  const [hijo, setHijo] = useState(inicial.hijo);
  useUso(inicial.perfil);
  const sesion = useMemo<Sesion>(
    () => ({
      perfil: inicial.perfil,
      hijos: inicial.hijos,
      alumno: authenticationManager.alumnoVisto(
        inicial.perfil,
        inicial.hijos,
        hijo,
      ),
      elegirHijo: (id) => {
        authenticationManager.guardarHijo(id);
        setHijo(id);
      },
      salir: alSalir,
    }),
    [inicial, hijo, alSalir],
  );
  return <SesionContext value={sesion}>{children}</SesionContext>;
}
function Rutas() {
  const { datos, error, recargar } = useCarga(
    authenticationManager.sesionActual,
  );
  useEffect(
    () => authenticationManager.alCerrarse(() => void recargar()),
    [recargar],
  );
  if (!datos)
    return (
      <main className="vista">
        <TemplateCarga error={error} alReintentar={recargar} />
      </main>
    );
  const { sesion } = datos;
  const rutas = (
    <Routes>
      <Route
        path="entrar"
        element={<PageLogin conSesion={Boolean(sesion)} alEntrar={recargar} />}
      />
      <Route
        path="solicitar-acceso"
        element={sesion ? <Navigate to="/" replace /> : <PageSolicitud />}
      />
      {sesion ? Privadas : <Route path="*" element={<AEntrar />} />}
    </Routes>
  );
  return sesion ? (
    <ConSesion
      key={sesion.perfil.id}
      inicial={sesion}
      alSalir={authenticationManager.salir}
    >
      {rutas}
    </ConSesion>
  ) : (
    rutas
  );
}
export default function App() {
  return (
    <Red>
      <BrowserRouter>
        <ProveedorTostada>
          <Suspense
            fallback={
              <main className="vista">
                <TemplateCarga />
              </main>
            }
          >
            <Routes>
              {Plantillas && (
                <Route path="plantillas" element={<Plantillas />} />
              )}
              <Route
                path="*"
                element={hayConexion ? <Rutas /> : <TemplateSinConexion />}
              />
            </Routes>
          </Suspense>
        </ProveedorTostada>
      </BrowserRouter>
    </Red>
  );
}
