const spawn = {
    unitType: UnitTypes.dagger,
    count: 1,
    team: Vars.state.rules.waveTeam,
    
    // Random offset radius in tiles
    positionRandomness: 2,
    
    tileX: -1,
    tileY: -1
};

spawn.spawn = () => {
	(Vars.net.client() ? spawnRemote : spawnLocal)();
	global.dialog.hide();
};

global.spawn = spawn;

// Singleplayer, directly spawn the units
function spawnLocal() {
    const worldX = spawn.tileX * Vars.tilesize;
    const worldY = spawn.tileY * Vars.tilesize;

    const randomRadius = spawn.positionRandomness * Vars.tilesize;
    
	for (let i = 0; i < spawn.count; i++) {
		Tmp.v1.rnd(Mathf.random(randomRadius));

		let unit = spawn.unitType.create(spawn.team);
		unit.set(worldX + Tmp.v1.x, worldY + Tmp.v1.y);
		unit.add();
	}
}

// Multiplayer, compile a function to send with /js, good for nydus and other abusive servers
function spawnRemote() {
	const unitCode = "UnitTypes." + spawn.unitType.name;
    const teamCode = "Team." + spawn.team.name;

    const worldX = spawn.tileX * Vars.tilesize;
    const worldY = spawn.tileY * Vars.tilesize;
    
    const randomRadius = Mathf.random(spawn.positionRandomness * Vars.tilesize);

	const command = [
	    "/js ",
		// loop optimisation
		(spawn.count > 1 ? "for(let i=0;i<" + spawn.count + ";i++){" : ""),
			"Tmp.v1.rnd(Mathf.random(" +randomRadius + "));",
			"let u=" + unitcode + ".create(" + teamcode + ");",
			"u.set(" + worldX + "+Tmp.v1.x," + worldY + "+Tmp.v1.y);",
			"u.add();",
		(spawn.count > 1 ? "}" : "")
	].join("");
	
	Call.sendChatMessage(command);
}
