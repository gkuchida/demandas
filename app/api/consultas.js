"use server"

export async function getDemandas(){
    const data = await fetch('http://10.15.22.19:2000/',{
        crossDomain:true,
        method: 'GET',
        headers: {'Content-Type':'text/html'}})
    const ps = await data.json()
    //console.log("Server execute API: ",ps)
    return ps
    ;
}