/**
 * factura controller
 */

import { factories } from '@strapi/strapi'
import axios from 'axios';

const creacionFactura = async (ctx, infoProducto, token, Existentecajero, Existentecliente, ExistenteVendedora) =>{
    const infoCompra = infoProducto.productosValidados
    const newDetalleFactura = []
    let precioTotal = 0;
    try {
        for(let i = 0; i < infoCompra.length; i++){
            const ProductoIva = infoCompra[i].valorUnitario + (infoCompra[i].valorUnitario * infoCompra[i].iva / 100)
            const subTotal = ProductoIva * infoCompra[i].cantidadCompra

            const dataDetFactura ={
                data:{
                    Cantidad: infoCompra[i].cantidadCompra,
                    Precio_Unitario: infoCompra[i].valorUnitario,
                    Subtotal: subTotal,
                    FK_producto: infoCompra[i].documentId
                }
            }
            const response = await axios.post(`http://127.0.1.1:1337/api/detalle-facturas`,dataDetFactura,
                {
                    headers:{
                        "Authorization": `bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            )
            const Dfactura = response.data.data
            newDetalleFactura.push(Dfactura.documentId)
            precioTotal += subTotal;
        }
        console.log('Entrando a la informacion de la factura')
        console.log(newDetalleFactura)
        const dataFactura = {
            data:{
                Fecha_Emision: "2025-04-15",
                Total: precioTotal,
                FK_cajero: Existentecajero.cajero,
                FK_cliente: Existentecliente.cliente,
                FK_detalle_facturas: newDetalleFactura,
                FK_vendedora: ExistenteVendedora.vendedora 
            }
        }
        console.log(dataFactura)
        const newFactura = await axios.post(`http://127.0.1.1:1337/api/facturas`,dataFactura,
            {
                headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        )
        console.log(newFactura.data.data)
        const factura = newFactura.data.data
        console.log('Id de la factura', factura.documentId)

        const facturaCreada = await axios.get(`http://127.0.1.1:1337/api/facturas/${factura.documentId}?populate=*`,
            {
                headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        )
        return facturaCreada.data.data
    } catch (error) {
        console.error('Error al crear factura:', error);
        ctx.throw(400, error);
    }

}

const cajeroExistente = async (ctx, token, cajero)=>{
    try {
        console.log('El documnet del cajero es:',cajero)
        let cajeroExiste
        const errores = []
        const response = await axios.get(`http://127.0.0.1:1337/api/cajeros`,
            {
                headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        )

        const info = response.data.data
        console.log('informacion de los clientes:',info)
        const existe = info.find(info => info.Documento === cajero)
        if(!existe){
            errores.push(`El cajero con el documento ${cajero} no existe`)
        }
        if(errores.length > 0){
            return {errores: errores, success: false}
        }else{
            cajeroExiste = existe.documentId
            return {cajero: cajeroExiste, success: true}
        }
    } catch (error) {
        console.error(error)
    }
}

const clienteExistente = async (ctx, token, cliente)=>{
    try {
        console.log('El documnet del cliente es:',cliente)
        let clienteExiste
        const errores = []
        const response = await axios.get(`http://127.0.0.1:1337/api/clientes`,
            {
                headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        )

        const info = response.data.data
        console.log('informacion de los clientes:',info)
        const existe = info.find(info => info.Documento === cliente)
        if(!existe){
            errores.push(`El cliente con el documento ${cliente} no existe`)
        }
        if(errores.length > 0){
            return {errores: errores, success: false}
        }else{
            clienteExiste = existe.documentId
            return {cliente: clienteExiste, success: true}
        }
    } catch (error) {
        console.error(error)
    }
}


const vendedoraExistente = async (ctx, token, vendedora)=>{
    try {
        console.log('El documnet de la vendedora es:',vendedora)
        let vendedoraExiste
        const errores = []
        const response = await axios.get(`http://127.0.0.1:1337/api/vendedoras`,
            {
                headers:{
                    "Authorization": `bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        )

        const info = response.data.data
        console.log('informacion de los clientes:',info)
        const existe = info.find(info => info.Documento === vendedora)
        if(!existe){
            errores.push(`El/La Vendedor@ con el documento ${vendedora} no existe`)
        }
        if(errores.length > 0){
            return {errores: errores, success: false}
        }else{
            vendedoraExiste = existe.documentId
            return {vendedora: vendedoraExiste, success: true}
        }
    } catch (error) {
        console.error(error)
    }
}

// const empleadosAndClienteExistentes = async (token, cajero, cliente, vendedora) =>{
//     try {
//         const urls = ['cajeros','clientes','vendedoras']
//         const datos = [cajero, cliente, vendedora]
//         console.log('Los documentos de los trabajadores y el clientre son:',datos)
//         const errores = []
//         for(let i = 0; i < urls.length; i++ ){
//             const response = await axios.get(`http://127.0.0.1:1337/api/${urls[i]}`,
//                 {
//                     headers:{
//                         "Authorization": `bearer ${token}`,
//                         "Content-Type": "application/json"
//                     }
//                 }
//             )

//             const info = response.data.data
//             console.log('informacion de trabajadores y clientes',info)
//             const existe = info.some(info => info.documentId === datos[i])
//             if(!existe){
//                 errores.push(`El ${urls[i]} no existe`)
//             }
//         }
//         if(errores.length > 0){
//             return errores
//         }else{
//             return true
//         }
//     } catch (error) {
        
//     }
// }

const actualizarcantidad = async (infoProducto, token) =>{
    try {
        console.log('imprimiendo informacion correcta',infoProducto.productosValidados)
        const informacionCompra = infoProducto.productosValidados
        for(let i = 0; i < informacionCompra.length; i++){
            const response = await axios.get(`http://127.0.0.1:1337/api/productos/${informacionCompra[i].documentId}`,
                {
                    headers:{
                        "Authorization": `bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            )
            const producto = response.data.data
            const cantidadActual = producto.Stock - informacionCompra[i].cantidadCompra

            await axios.put(`http://127.0.0.1:1337/api/productos/${informacionCompra[i].documentId}`,
                {
                    data:{
                        Stock: cantidadActual
                    }
                },
                {
                    headers:{
                        "Authorization": `bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            )
        }
    } catch (error) {
        console.error(error)
    }

}


const ProductoExistente = async (producto, token) =>{
    // variable en donde almacenaremos los errores
    const errores = []
    // variable en donde alamcenamos los productos encontrados
    const productosValidados = [];
    // solicitud para traer la informacion de los productos
    const response = await axios.get(`http://127.0.0.1:1337/api/productos`,
        {
            headers:{
                "Authorization": `bearer ${token}`,
                "Content-Type": "application/json"
            }
        }
    )
    // alamacenamos la informacion de cada producto
    const infoProductos = response.data.data
    console.log(infoProductos)

    // const existe = infoProductos.some(p => p.documentId === producto )
    // console.log(existe)

    // recorremos los productos que el usuario quiere comprar
    for (let i = 0; i < producto.length; i++) {
        // guardamos la infoamcion del producto que desea el usuario 
        const productoSolicitado = producto[i];

        // buscamos el producto por el nombre y guardamos la la informacion del producto encontrado
        const productoEncontrado = infoProductos.find(
            p => p.Name === productoSolicitado.ProductName
        );
        // si el producto no existe
        if (!productoEncontrado) {
            // guardamos un mensaje de error
            errores.push(`El producto ${productoSolicitado.ProductName} no existe, por favor verifique el nombre del producto`);
        } else {
            // guardamos la cantidad disponoble del producto encontrado
            const cantidadActual = productoEncontrado.Stock;
            // obtenemos la cantidad que el usuario quiere comprar
            const cantidadDeseada = productoSolicitado.compraProudct;

            // si la cantidad que el usuario desea comprar es mayor a la disponible
            if (cantidadDeseada > cantidadActual) {
                // guadamos un error a la lista de errores
                errores.push(
                    `La cantidad de ${productoSolicitado.ProductName} que deseas comprar (${cantidadDeseada}) es mayor a la que tenemos actualmente en stock (${cantidadActual})`
                );
            } else {
                // guardamos el documentId y la cantidad que el usuario quiero comprar
                productosValidados.push({
                    documentId: productoEncontrado.documentId,
                    cantidadCompra: cantidadDeseada,
                    valorUnitario: productoEncontrado.Price,
                    iva: productoEncontrado.Iva 
                });
            }
        }
    }

    // si existe algun error mostramos en pantalla los errores
    if (errores.length > 0) {
        console.log("Errores encontrados:", errores);
        return { success: false, errores: errores }; // Retornamos un objeto con success y la lista de errores
    } else {
        // Si no existe ningún error, retornamos la lista de información
        console.log("Productos validados:", productosValidados);
        return { success: true, productosValidados: productosValidados }; // Retornamos un objeto con success y los productos validados
    }

}

export default factories.createCoreController('api::factura.factura', ({strapi})=>({
    async NewFactura(ctx){
        try {

            const{producto, cajero, cliente, vendedora} = ctx.request.body

            if(!producto || !cajero || !cliente || !vendedora){
                return ctx.badRequest('Todos los campos deben ser completados para poder iniciar la facturacion');
            }
            console.log('Los datos obtenidos son:',producto, cajero, cliente, vendedora)

            const token = ctx.request.headers.authorization.split(" ")[1];
            console.log(token);

            const infoProducto = await ProductoExistente(producto, token)
            if(infoProducto.success === false){
                console.log("Errores:", infoProducto.errores);
                ctx.status = 400
                return ctx.send({message: infoProducto.errores});
            }

            await actualizarcantidad(infoProducto, token)


            // const existente = await empleadosAndClienteExistentes(token, cajero, cliente, vendedora)
            // if(existente !== true){
            //     return ctx.badRequest(`Los errores son:`, existente)
            // }
            
            const Existentecajero = await cajeroExistente(ctx, token, cajero)
            if(Existentecajero.success === false){
                console.log("Errores:", Existentecajero.errores)
                ctx.status = 400
                return ctx.send({message: Existentecajero.errores});
            }
            

            const Existentecliente = await clienteExistente(ctx, token, cliente)
            if(Existentecliente.success === false){
                console.log("Errores:", Existentecliente.errores)
                ctx.status = 400
                return ctx.send({message: Existentecliente.errores});
            }

            const ExistenteVendedora = await vendedoraExistente(ctx, token, vendedora)
            if(ExistenteVendedora.success === false){
                console.log("Errores:", ExistenteVendedora.errores)
                ctx.status = 400
                return ctx.send({message: ExistenteVendedora.errores});
            }

            const factura = await creacionFactura(ctx,infoProducto, token, Existentecajero, Existentecliente, ExistenteVendedora)


            ctx.status = 200
            return ctx.send({mesaage: 'Compra realizada con exito', factura: factura})
        } catch (error) {
            console.error(error)   
        }
    }
}));