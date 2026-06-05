const maxCount = 100;
const maxRandomness = 10;

let unitsList = null;
let selection = null;
let dialog = null;
let clickHandler = null;

const spawn = global.spawn;

global.initUI = () => {
    unitsList = Vars.content.units().sort();
    
    initTeamSelectionDialog();
    initHud();
    initMainDialog();
    
    global.dialog = dialog;
};

function initTeamSelectionDialog() {
    const teams = Team.baseTeams;
    selection = new BaseDialog("Set Team");

    selection.cont.pane(pane => {
	    for (let i = 0; i < teams.length; i++) {
            const team = teams[i];
        
            pane.button("[#" + team.color + "]" + team.name, () => {
                spawn.team = team;
                selection.hide();
            }).growX().pad(8);
        
            pane.row();
        }
    }).size(400, 350);

    selection.addCloseButton();
}

function initHud() {
    Vars.ui.hudGroup.fill(null, full => {
        full.name = "unit-spawn";
        full.bottom().left();
        
        full.visibility = () => {
            if (!Vars.ui.hudfrag.shown || Vars.ui.minimapfrag.shown()) {
                return false;
            }
            
            if (!Vars.mobile) {
                return true;
            }
            
            const input = Vars.control.input;
            return input.lastSchematic == null || input.selectPlans.isEmpty();
        }
        
        full.button(new TextureRegionDrawable(Icon.units), 24, () => {
	        if (Vars.net.client()) {
		        if (!Vars.player.admin) {
			        Vars.ui.showInfoToast("You egg that would desync", 5);
			        return;
		        }
	        } else if (Vars.state.rules.sector) {
		        Vars.ui.showInfoToast("No cheating! [red]*slaps hand*", 5);
		        return;
	        }
        
	        dialog.show();
        });
        
        if (Vars.mobile) {
            full.moveBy(0, Scl.scl(46 * 4 + 30));
        }
    });
}

function initMainDialog() {
    dialog = new BaseDialog("Unit Factory");
	const table = dialog.cont;

	/* Unit info */
	const info = table.table().get();
	const image = info.image(spawn.unitType.uiIcon).height(64).padBottom(5).get();
	info.label(() => spawn.unitType.localizedName).padLeft(5);
	table.row();

	/* Unit selection */
	table.pane(list => {
		let i = 0;
		
		unitsList.each(unit => {
			// Block "unit" for payloads, ignore core units (hack)
			if (unit.isHidden() || unit.fogRadius == 0) {
                return;
            }

			if (i++ % 5 == 0) {
				list.row();
			}

			const icon = new TextureRegionDrawable(unit.uiIcon);
			
			list.button(icon, () => {
			    spawn.unitType = unit;
			    image.setDrawable(icon);
			}).size(96).padLeft(10).padBottom(10);
		});
	}).top().center().growX();
	
	table.row();

	const slidersTable = table.table().center().bottom().get();
	slidersTable.defaults().left();
	
	/* Random selection */
	const randomnessSlider = slidersTable.slider(0, maxRandomness, 0.125, spawn.positionRandomness, n => {
		spawn.positionRandomness = n;
		randomnessField.setText(String(n));
	}).width(300).padRight(5).get();
	
	slidersTable.label(() => "Randomness: ");
	
	const randomnessField = slidersTable.field(String(spawn.positionRandomness), text => {
		const value = Number(text);

        if (!Number.isNaN(value)) {
            spawn.positionRandomness = Mathf.clamp(value, 0, maxRandomness);
        }
        
		randomnessSlider.value = spawn.positionRandomness;
	}).get();
	
	randomnessField.validator = text => !isNaN(parseInt(text));
	slidersTable.row();
    
	/* Count selection */
	const countSlider = slidersTable.slider(1, maxCount, spawn.count, n => {
		spawn.count = n;
		countField.setText(String(n));
	}).width(300).padRight(5).get();
	
	slidersTable.label(() => "Count: ");
	
	const countField = slidersTable.field(String(spawn.count), text => {
		const value = Number(text);

        if (!Number.isNaN(value)) {
            spawn.count = Mathf.clamp(value, 0, maxCount);
        }

		countSlider.value = spawn.count;
	}).get();
	
	countField.validator = text => !isNaN(parseInt(text));
	table.row();
	
	const positionButton = table.button("Set Position", () => {
		dialog.hide();
		clickHandler = world => {
			spawn.tileX = World.toTile(world.x);
            spawn.tileY = World.toTile(world.y);
            
			positionButton.getLabel().setText("Spawn at " + spawn.tileX + ", " + spawn.tileY);
			dialog.show();
			clickHandler = null;
		};
	}).width(250).get();

	table.row();

	/* Dialog buttons */
	dialog.addCloseButton();
	dialog.buttons.button("Spawn", Icon.modeAttack, spawn.spawn)
	    .disabled(() => !Vars.world.passable(spawn.tileX, spawn.tileY));

	const teamRect = extend(TextureRegionDrawable, Tex.whiteui, {});
	teamRect.tint.set(spawn.team.color);
	
	dialog.buttons.button("Set Team", teamRect, 40, () => {
        showTeamSelectionDialog();
        teamRect.tint.set(spawn.team.color);
    });
}

function showTeamSelectionDialog() {
	Core.app.post(() => selection.show());
}

Events.run(Trigger.update, () => {
	if (!clickHandler || !Core.input.justTouched()) {
		return;
	}

    // Clicked over a UI element, try again next time
	if (Core.scene.hasMouse()) {
        return;
    }

    clickHandler(Core.input.mouseWorld());
});
