// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import DetalleProducto from "../paginas/DetalleProducto";

const productoMock = {
  id: 3,
  codigo: "CL003",
  nombre: "Cilindro GLP 15 kg",
  categoria: "Cilindros de Gas",
  stock: 15,
  precio: 24000,
  descripcion: "Cilindro de gas licuado de 15 kg",
  imagen: "/img/cilindro15.png",
};

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes("/resenas/producto/")) {
      return new Response(JSON.stringify({ promedio: 0, total: 0, resenas: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(JSON.stringify(productoMock), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("La ruta /producto/3 muestra los datos del producto 3", async () => {
  render(
    <MemoryRouter initialEntries={["/producto/3"]}>
      <Routes>
        <Route path="/producto/:id" element={<DetalleProducto />} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByText("Cilindro GLP 15 kg")).toBeInTheDocument();
  expect(screen.getByText(/CL003/)).toBeInTheDocument();
});