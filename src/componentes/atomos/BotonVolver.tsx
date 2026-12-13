import { Link } from 'react-router-dom'

function BotonVolver() {

    return (
        <Link
        to={`/productos`}
            className='btn btn-volcan ' 
        >
            Volver a los Productos
        
        </Link>
    )
}

export default BotonVolver