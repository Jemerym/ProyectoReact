// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import FormularioContacto from "../componentes/organismos/FormularioContacto";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

beforeEach(() => localStorage.clear());

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("Avisa el campo de nombre esta vacio", () => {
  const alerta = vi.spyOn(window, "alert").mockImplementation(() => {});

  render(<FormularioContacto />);

  fireEvent.click(screen.getByRole("button", { name: /enviar mensaje/i }));
  expect(alerta).toHaveBeenCalledWith("Debe ingresar su nombre");
});

test("Se envia formulario correctamente", async () => {
  const alerta = vi.spyOn(window, "alert").mockImplementation(() => {});
  const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(JSON.stringify({ id: 1 }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    })
  );

  render(<FormularioContacto />);

  const [nombre, correo, mensaje] = screen.getAllByRole("textbox");
  const motivo = screen.getByLabelText(/motivo de la consulta/i);

  fireEvent.change(nombre, { target: { value: "Jeremey" } });
  fireEvent.change(correo, { target: { value: "jeremy@gmail.com" } });
  fireEvent.change(motivo, { target: { value: "CONSULTA_GENERAL" } });
  fireEvent.change(mensaje, { target: { value: "Hola" } });

  fireEvent.click(screen.getByRole("button", { name: /enviar mensaje/i }));

  await waitFor(() => {
    expect(alerta).toHaveBeenCalledWith("Mensaje guardado correctamente");
  });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
