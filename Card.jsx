export function Card({ name, darkMode }) {
    return (
        <div className="card2 p2">
            <h4 className="mt1 mb1">Name: {name}</h4>
            <hr />
            <br />
            <h4>
                This is reusable Card component with name and Dark mode as Prop.
            </h4>
            Dark Mode is:
            <span className="fsl w5" style={{ textAlign: "center" }}>
                {darkMode ? "ON" : "OFF"}
            </span>
        </div>
    );
}