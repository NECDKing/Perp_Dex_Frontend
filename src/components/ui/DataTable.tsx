import type { ReactNode } from "react"

export type Column<T> = {
    header: string
    width: string
    render: (row: T) => ReactNode
}

type DataTableProps<T> = {
    columns: Column<T>[]
    rows: T[]
    getKey: (row: T) => string | number
    selectedKey?: string | number | null
    onSelect?: (row: T) => void
    emptyMessage?: string
}

export const DataTable = <T,>({ columns, rows, getKey, selectedKey, onSelect, emptyMessage }: DataTableProps<T>) => {
    return (
        <div className="w-full overflow-y-auto max-h-72">
            <table className="w-full text-center table-fixed">
                <colgroup>
                    {columns.map((col, i) => (
                        <col key={i} style={{ width: col.width }} />
                    ))}
                </colgroup>
                <thead className="sticky top-0 bg-zinc-500">
                    <tr>
                        {columns.map((col, i) => (
                            <th key={i} className="py-2">{col.header}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.length === 0 && emptyMessage ? (
                        <tr>
                            <td colSpan={columns.length} className="py-6 text-zinc-400">{emptyMessage}</td>
                        </tr>
                    ) : rows.map(row => {
                        const key = getKey(row)
                        const isSelected = selectedKey !== undefined && selectedKey !== null && key === selectedKey
                        return (
                            <tr
                                key={key}
                                onClick={() => onSelect?.(row)}
                                className={`transition-colors duration-100 hover:bg-zinc-500 active:bg-black ${isSelected ? "bg-black" : ""} ${onSelect ? "cursor-pointer" : ""}`}
                            >
                                {columns.map((col, i) => (
                                    <td key={i} className="py-2">{col.render(row)}</td>
                                ))}
                            </tr>
                        )
                    })}
                </tbody>
            </table>
        </div>
    )
}
