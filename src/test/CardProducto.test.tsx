// @vitest-environment jsdom
import { afterEach, expect, test } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import '@testing-library/jest-dom/vitest'
import CardProductos from "../componentes/moleculas/CardProductos";
import { MemoryRouter } from "react-router-dom";

afterEach(() => cleanup())

const prod = {
    id: 1,
    codigo: "CL001",
    nombre: "Cilindro GLP 5 kg",
    categoria: "Cilindros de Gas",
    stock: 20,
    precio: 12000,
    descripcion: "Cilindro portátil de 5 kg",
    imagen: "/img/cilindro5.png",
};

test("muestra el nombre del producto", () =>{
    render(<MemoryRouter><CardProductos {...prod}/></MemoryRouter>);
    expect(screen.getByText(prod.nombre)).toBeInTheDocument();
});

test("muesta el stock del producto", () =>{
    render(<MemoryRouter><CardProductos {...prod}/></MemoryRouter>);
    expect(screen.getByText(`Stock: ${prod.stock}`)).toBeInTheDocument();
});

test("muestra el boton ver producto", () =>{
    render(<MemoryRouter><CardProductos {...prod}/></MemoryRouter>);
    expect(screen.getByText("Ver producto")).toBeInTheDocument();
});
