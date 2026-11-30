// Parametric Slide-On Clipboard Slingshot Anchor (Zero Supports, Print Flat on Z=0)
// Adjust slot_back / slot_mouth to match your clipboard + laminated Launch Mat thickness.

slot_back   = 3.4;  // Tight pinch inside slot (mm)
slot_mouth  = 3.9;  // Entry opening (mm)
clip_depth  = 26.0; // How far clip slides onto clipboard (mm)
clip_width  = 22.0; // Total width along clipboard edge (mm)
post_width  = 10.0; // Width of rubber-band retaining hook (mm)
spine       = 4.0;
bot_t       = 3.2;

top_y          = bot_t + slot_mouth + 2.8;
slot_bot       = bot_t;
slot_top_back  = bot_t + slot_back;
slot_top_mouth = bot_t + slot_mouth;
mouth_x        = clip_depth - 2.0;
neck_top       = top_y + 6.5;
head_top       = top_y + 9.8;

module base_profile() {
    polygon([
        [0, 0],
        [clip_depth, 0],
        [clip_depth, slot_bot - 0.8],
        [mouth_x, slot_bot],
        [spine, slot_bot],
        [spine, slot_top_back],
        [mouth_x, slot_top_mouth],
        [clip_depth, slot_top_mouth + 0.8],
        [clip_depth, top_y],
        [0, top_y]
    ]);
}

module post_profile() {
    polygon([
        [9.0, top_y],
        [9.0, neck_top],
        [10.6, neck_top + 1.3],
        [10.6, head_top],
        [0.4, head_top],
        [0.4, neck_top + 1.3],
        [2.5, neck_top],
        [2.5, top_y]
    ]);
}

module anchor() {
    linear_extrude(height = clip_width) base_profile();
    linear_extrude(height = post_width) post_profile();
}

// Left + Right mirror pair spaced 8 mm apart
anchor();
translate([clip_depth * 2 + 8, 0, 0]) mirror([1, 0, 0]) anchor();
