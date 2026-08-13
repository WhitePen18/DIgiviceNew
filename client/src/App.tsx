// Style reminder: the app shell is intentionally just the Pocket Observatory game surface; no generic template chrome should leak into the device.
import { Route, Switch } from "wouter";
import GameCanvas from "./components/GameCanvas";


function Router() {
  return (
    <Switch>
      <Route path={"/"} component={GameCanvas} />
      <Route component={GameCanvas} />
    </Switch>
  );
}

function App() {
  return <Router />;
}

export default App;
