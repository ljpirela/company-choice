import csv
import os
import sys

# Añade la carpeta packages/ del monorepo a las rutas donde Python busca
# módulos, para poder importar el paquete compartido incidents_core.
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PACKAGES_DIR = os.path.join(SCRIPT_DIR, "..", "packages")
sys.path.insert(0, PACKAGES_DIR)

from incidents_core.analysis import (
    INVALID_RULES,
    RESULT_FIELDS,
    analyze_records,
    summary_to_rows,
)

SEPARATOR = "=" * 60
LABEL_WIDTH = 30

SCORE_LABELS = {
    1: "Very dissatisfied",
    2: "Dissatisfied",
    3: "Neutral",
    4: "Satisfied",
    5: "Very satisfied",
}


def load_csv(path):
    """Lee el CSV y devuelve una lista de diccionarios (una fila = un dict)."""
    with open(path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        return list(reader)


def dotted(label, value, width=LABEL_WIDTH):
    """Devuelve 'label ....... valor' con el valor alineado a la derecha."""
    dots = "." * (width - len(label))
    return f"{label} {dots} {value:>3}"


def percent(count, total):
    """Devuelve el porcentaje con un decimal, ej.: '(14.7%)'."""
    if total == 0:
        return "(0.0%)"
    return f"({count / total * 100:.1f}%)"


def print_counts(title, counts, total):
    """Imprime un bloque de conteos con ramas ├─ / └─ y porcentajes."""
    print(title)
    items = list(counts.items())
    for index, (name, count) in enumerate(items):
        branch = "└─" if index == len(items) - 1 else "├─"
        print(f"  {branch} {dotted(name, count)}  {percent(count, total)}")
    print()


def print_report(summary, source_name):
    """Imprime el reporte completo en consola."""
    valid = summary["valid"]

    print(SEPARATOR)
    print("  TRACKFLOW — INCIDENT REPORT ANALYSIS")
    print(f"  Source file: {source_name}")
    print(SEPARATOR)
    print()

    print(dotted("TOTAL RECORDS IN FILE", summary["total"], LABEL_WIDTH + 5))
    print(f"  ├─ {dotted('Valid records', valid)}")
    print(f"  └─ {dotted('Invalid / incomplete', summary['invalid'])}")
    print()

    print("INVALID RECORDS BREAKDOWN")
    triggered = [
        (rule, count)
        for rule, count in summary["invalid_by_rule"].items()
        if count > 0
    ]
    if not triggered:
        print("  └─ No invalid records found")
    for index, (rule, count) in enumerate(triggered):
        branch = "└─" if index == len(triggered) - 1 else "├─"
        print(f"  {branch} {dotted(INVALID_RULES[rule], count)}")
    print()

    print_counts(
        "BREAKDOWN BY CATEGORY (valid records)", summary["by_category"], valid
    )
    print_counts(
        "BREAKDOWN BY STATUS (valid records)", summary["by_status"], valid
    )
    print_counts(
        "BREAKDOWN BY COUNTRY (valid records)", summary["by_country"], valid
    )

    satisfaction = summary["satisfaction"]
    print("SATISFACTION INDEX (closed incidents)")
    print(
        f"  Scored incidents: {satisfaction['scored']} "
        f"of {satisfaction['closed']}"
    )
    print(f"  Average score: {satisfaction['average']:.2f} / 5.00")
    for score, count in satisfaction["distribution"].items():
        branch = "└─" if score == 5 else "├─"
        label = f"Score {score} ({SCORE_LABELS[score]})"
        print(f"  {branch} {dotted(label, count)}")
    print()
    print(SEPARATOR)

def export_results(summary, output_path="results.csv"):
    """Guarda el resumen en un CSV con una fila por métrica."""
    with open(output_path, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=RESULT_FIELDS)
        writer.writeheader()
        writer.writerows(summary_to_rows(summary))
    print(f"Results exported to {output_path}")


def ask_export():
    """Pregunta si exportar. Acepta y/s (sí) o n (no)."""
    while True:
        answer = input("Export results to CSV? [y / n]: ").strip().lower()
        if answer in ("y", "s"):
            return True
        if answer == "n":
            return False
        print("Please answer 'y' or 'n'.")

def main():
    if len(sys.argv) != 2:
        print("Uso: python analyze.py <ruta_al_csv>")
        sys.exit(1)

    path = sys.argv[1]

    if not os.path.exists(path):
        print(f"Archivo no encontrado: {path}")
        sys.exit(1)

    rows = load_csv(path)
    summary = analyze_records(rows)
    print_report(summary, os.path.basename(path))
    if ask_export():
        export_results(summary)
    else:
        print("Export skipped.")


if __name__ == "__main__":
    main()