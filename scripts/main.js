if (Vars.headless) {
    print("This mod is meant for clients with GUI and won't do anything on headless servers!");
    return;
}

require("spawn");
require("ui");

Events.on(ClientLoadEvent, global.initUI);
