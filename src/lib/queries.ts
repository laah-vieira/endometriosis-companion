import {
  queryOptions,
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  getSnapshot,
  addSymptom,
  deleteSymptom,
  addMedication,
  deleteMedication,
  logMedication,
  startPeriod,
  addSleep,
  deleteSleep,
  addFood,
  deleteFood,
  addExercise,
  deleteExercise,
  addSurgery,
  deleteSurgery,
  addExam,
  deleteExam,
} from "@/lib/server-fns";
import type { DBSnapshot } from "@/lib/types";

export const EMPTY_SNAPSHOT: DBSnapshot = {
  symptoms: [],
  periods: [],
  medications: [],
  medLogs: [],
  appointments: [],
  sleep: [],
  food: [],
  exercise: [],
  surgeries: [],
  exams: [],
};

// Query única com o snapshot do DB. É pré-carregada no loader (SSR) e
// reidratada no cliente pelo TanStack Query.
export const snapshotQueryOptions = () =>
  queryOptions({
    queryKey: ["db-snapshot"],
    queryFn: () => getSnapshot(),
  });

// Substitui o antigo useDB(localStorage): agora lê do servidor via Query.
export function useDB(): DBSnapshot {
  const { data } = useQuery(snapshotQueryOptions());
  return data ?? EMPTY_SNAPSHOT;
}

// Hook genérico de mutação que invalida o snapshot ao concluir.
function useSnapshotMutation<TArgs>(fn: (data: TArgs) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: TArgs) => fn(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["db-snapshot"] }),
  });
}

export const useAddSymptom = () =>
  useSnapshotMutation((data: Parameters<typeof addSymptom>[0]["data"]) =>
    addSymptom({ data }),
  );
export const useDeleteSymptom = () =>
  useSnapshotMutation((id: string) => deleteSymptom({ data: { id } }));

export const useAddMedication = () =>
  useSnapshotMutation((data: Parameters<typeof addMedication>[0]["data"]) =>
    addMedication({ data }),
  );
export const useDeleteMedication = () =>
  useSnapshotMutation((id: string) => deleteMedication({ data: { id } }));
export const useLogMedication = () =>
  useSnapshotMutation((data: Parameters<typeof logMedication>[0]["data"]) =>
    logMedication({ data }),
  );

export const useStartPeriod = () =>
  useSnapshotMutation((data: Parameters<typeof startPeriod>[0]["data"]) =>
    startPeriod({ data }),
  );

export const useAddSleep = () =>
  useSnapshotMutation((data: Parameters<typeof addSleep>[0]["data"]) =>
    addSleep({ data }),
  );
export const useDeleteSleep = () =>
  useSnapshotMutation((id: string) => deleteSleep({ data: { id } }));

export const useAddFood = () =>
  useSnapshotMutation((data: Parameters<typeof addFood>[0]["data"]) =>
    addFood({ data }),
  );
export const useDeleteFood = () =>
  useSnapshotMutation((id: string) => deleteFood({ data: { id } }));

export const useAddExercise = () =>
  useSnapshotMutation((data: Parameters<typeof addExercise>[0]["data"]) =>
    addExercise({ data }),
  );
export const useDeleteExercise = () =>
  useSnapshotMutation((id: string) => deleteExercise({ data: { id } }));

export const useAddSurgery = () =>
  useSnapshotMutation((data: Parameters<typeof addSurgery>[0]["data"]) =>
    addSurgery({ data }),
  );
export const useDeleteSurgery = () =>
  useSnapshotMutation((id: string) => deleteSurgery({ data: { id } }));

export const useAddExam = () =>
  useSnapshotMutation((data: Parameters<typeof addExam>[0]["data"]) =>
    addExam({ data }),
  );
export const useDeleteExam = () =>
  useSnapshotMutation((id: string) => deleteExam({ data: { id } }));
