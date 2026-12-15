// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import Productos from "../paginas/Productos";
import "@testing-library/jest-dom/vitest";

const cantidades: Record<string, number> = {
  "Cilindros de Gas": 4,
  "Reguladores": 3,
  "Manguera y Conexiones": 4,
  "Accesorios": 3,
};

const productosMock = Object.entries(cantidades).flatMap(([categoria, total], catIdx) =>
  Array.from({ length: total }, (_, idx) => {
    const id = catIdx * 10 + idx + 1;
    return {
      id,
      codigo: `COD${id}`,
      nombre: `${categoria} ${idx + 1}`,
      categoria,
      stock: 10,
      precio: 10000,
      descripcion: `Descripción ${id}`,
      imagen: `/img/prod-${id}.png`,
    };
  })
);

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    const cuerpo = url.includes("/resenas/resumen") ? [] : productosMock;
    return new Response(JSON.stringify(cuerpo), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("Muestra una card por cada producto (14)", async () => {
  render(
    <MemoryRouter>
      <Productos />
    </MemoryRouter>
  );

  expect(await screen.findAllByText("Ver producto")).toHaveLength(14);
});

test("Cada categoría agrupa solo sus productos", async () => {
  render(
    <MemoryRouter>
      <Productos />
    </MemoryRouter>
  );

  await screen.findAllByText("Ver producto");

  Object.entries(cantidades).forEach(([categoria, cantidad]) => {
    const seccion = screen.getByRole("heading", { name: categoria }).parentElement as HTMLElement;
    expect(within(seccion).getAllByText("Ver producto")).toHaveLength(cantidad);
  });
});