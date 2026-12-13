function BotonCarrito({ onClick }: { onClick?: () => void }) {
    
    return (

        <button className='btn btn-volcan' onClick={onClick}>
            Añadir al carro
        </button>
        
    );
}

export default BotonCarrito
