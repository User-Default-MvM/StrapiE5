export default[
    {
        method: 'POST',
        path: '/api/facturas/new-producto',
        handler: 'api::factura.factura.NewFactura',
        config:{
            auth: false
        }
    }
]