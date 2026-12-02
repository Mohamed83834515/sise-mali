// simadou/allColonnes/planSite-columns.tsx
import { buildColumns } from "@/shared/tables/column-builder"
import { GenericRowActions } from "@/shared/tables/GenericRowActions"
import { UserPen, Trash2 } from "lucide-react"

export const buildPlanSiteColumns = (
    niveaux: any[],
    currentNiveauNombre: number,
    onEdit: (row: any) => void,
    onDeleteRequest: (row: any) => void
) => {
    const parentNiveaux = niveaux
        .filter((n: any) => n.nombre_nsc < currentNiveauNombre)
        .sort((a: any, b: any) => b.nombre_nsc - a.nombre_nsc)

    const getParentHierarchy = (row: any) => {
        const hierarchy: any[] = []
        let currentParent = row.parent_ds
        while (currentParent && typeof currentParent === 'object') {
            hierarchy.push(currentParent)
            currentParent = currentParent.parent_ds
        }
        return hierarchy
    }

    const baseColumns = buildColumns([
        {
            type: "text",
            key: "code_ds",
            title: "Code",
            maxWidth: "w-24 max-w-28",
        },
        {
            type: "text",
            key: "code_relai_ds",
            title: "Sigle",
            maxWidth: "w-32 max-w-44",
        },
        {
            type: "text",
            key: "intutile_ds",
            title: "Libellé",
            maxWidth: "min-w-[200px] max-w-md",
        },
    ])

    const parentColumns = parentNiveaux.map((parent: any) => ({
        id: `parent_${parent.id_nsc}`,
        header: parent.libelle_nsc,
        meta: {
            className: "min-w-[220px] max-w-md",
            thClassName: "min-w-[220px] max-w-md",
        },
        cell: ({ row }: any) => {
            const hierarchy = getParentHierarchy(row.original)
            const parentIndex = parentNiveaux.findIndex((p: any) => p.id_nsc === parent.id_nsc)
            return hierarchy[parentIndex]?.intutile_ds || '-'
        },
    }))

    const actionColumn = {
        id: "actions",
        header: "ACTIONS",
        meta: {
            className: "w-20 text-right shrink-0",
            thClassName: "w-20 text-right shrink-0",
        },
        cell: ({ row }: any) => (
            <GenericRowActions
                row={row}
                actions={[
                    {
                        label: "Modifier",
                        icon: <UserPen size={16} />,
                        onClick: () => onEdit(row.original),
                    },
                    {
                        label: "Supprimer",
                        icon: <Trash2 size={16} />,
                        className: "text-red-500!",
                        separator: true,
                        onClick: () => onDeleteRequest(row.original),
                    },
                ]}
            />
        ),
    }

    return [...baseColumns, ...parentColumns, actionColumn]
}