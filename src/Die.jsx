export default function Die(props){
    return(
        <button className="die" onClick={()=>props.toggleHeld(props.id)} style={props.isHeld ? { backgroundColor: "green" }: null}>{props.value}</button>
    )
}
