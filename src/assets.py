import sys, base64, io, json, glob
from PIL import Image
T = glob.glob(sys.argv[1] + '/*/assets/minecraft/textures')[0]
def b64(im):
    b = io.BytesIO(); im.save(b, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def tint(im, rgb):
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a = px[x,y]; px[x,y] = (r*rgb[0]//255, g*rgb[1]//255, b*rgb[2]//255, a)
    return im
B = lambda n: Image.open(f'{T}/blocks/{n}.png').convert('RGBA')
GRASS=(124,189,107); LEAF=(72,181,24)
out = {
 'grass_top': b64(tint(B('grass_top'), GRASS)),
 'grass_side': b64(B('grass_side')),
 'dirt': b64(B('dirt')), 'stone': b64(B('stone')), 'cobblestone': b64(B('cobblestone')),
 'planks': b64(B('planks_oak')), 'log': b64(B('log_oak')), 'log_top': b64(B('log_oak_top')),
 'leaves': b64(tint(B('leaves_oak'), LEAF)), 'tallgrass': b64(tint(B('tallgrass'), GRASS)),
}
w = Image.open(f'{T}/gui/widgets.png').convert('RGBA')
out['hotbar'] = b64(w.crop((0,0,182,22)))
out['sel'] = b64(w.crop((0,22,24,46)))
out['btn'] = b64(w.crop((0,66,200,86)))
out['btn_hover'] = b64(w.crop((0,86,200,106)))
out['btn_off'] = b64(w.crop((0,46,200,66)))
bg = Image.open(f'{T}/gui/options_background.png').convert('RGBA')
out['menu_bg'] = b64(bg)
ic = Image.open(f'{T}/gui/icons.png').convert('RGBA')
out['cross'] = b64(ic.crop((0,0,15,15)))
out['heart'] = b64(ic.crop((52,0,61,9)))
out['half'] = b64(ic.crop((61,0,70,9)))
out['hbox'] = b64(ic.crop((16,0,25,9)))
E=lambda n: Image.open(f'{T}/entity/{n}.png').convert('RGBA')
out['pig']=b64(E('pig/pig'));out['cow']=b64(E('cow/cow'));out['steve']=b64(E('steve'))
for n in ['stick','wood_pickaxe','stone_pickaxe','wood_axe','stone_axe','wood_shovel','stone_shovel','wood_sword','stone_sword','porkchop_raw','beef_raw']:
    out['i_'+n]=b64(Image.open(f'{T}/items/{n}.png').convert('RGBA'))
for n in ['top','front','side']: out['ct_'+n]=b64(B('crafting_table_'+n))
out['gui_inv']=b64(Image.open(f'{T}/gui/container/inventory.png').convert('RGBA').crop((0,0,176,166)))
out['gui_table']=b64(Image.open(f'{T}/gui/container/crafting_table.png').convert('RGBA').crop((0,0,176,166)))
out['sign']=b64(E('sign'));out['chest']=b64(E('chest/normal'))
for n in ['book_written']: out['i_written_book']=b64(Image.open(f'{T}/items/{n}.png').convert('RGBA'))
bk=Image.open(f'{T}/gui/book.png').convert('RGBA');out['gui_book']=b64(bk.crop((0,0,192,192)))
out['bk_next']=b64(bk.crop((0,192,23,205)));out['bk_next_h']=b64(bk.crop((23,192,46,205)));out['bk_prev']=b64(bk.crop((0,205,23,218)));out['bk_prev_h']=b64(bk.crop((23,205,46,218)))
g54=Image.open(f'{T}/gui/container/generic_54.png').convert('RGBA');ch=Image.new('RGBA',(176,167));ch.paste(g54.crop((0,0,176,71)),(0,0));ch.paste(g54.crop((0,126,176,222)),(0,71));out['gui_chest']=b64(ch)
mt=Image.new('RGBA',(16,16));
for y in range(16):
    for x in range(16): mt.putpixel((x,y),(248,0,248,255) if (x<8)==(y<8) else (0,0,0,255))
out['missing']=b64(mt)
out['sun']=b64(Image.open(f'{T}/environment/sun.png').convert('RGBA'))
out['moon']=b64(Image.open(f'{T}/environment/moon_phases.png').convert('RGBA').crop((0,0,32,32)))
for i in range(10): out['crack%d'%i]=b64(B('destroy_stage_%d'%i))
out['clouds']=b64(Image.open(f'{T}/environment/clouds.png').convert('RGBA'))
out['food_e']=b64(ic.crop((16,27,25,36)));out['food_f']=b64(ic.crop((52,27,61,36)));out['food_h']=b64(ic.crop((61,27,70,36)))
out['font']=b64(Image.open(f'{T}/font/ascii.png').convert('RGBA'))
for n in ['bedrock','coal_ore','iron_ore','gold_ore','diamond_ore','redstone_ore','lapis_ore']: out[n]=b64(B(n))
for n,f in [('coal','coal'),('diamond','diamond'),('redstone','redstone_dust'),('lapis','dye_powder_blue'),('rotten_flesh','rotten_flesh'),('bone','bone'),('string','string'),('arrow','arrow')]:
    out['i_'+n]=b64(Image.open(f'{T}/items/{f}.png').convert('RGBA'))
out['zombie']=b64(E('zombie/zombie'));out['skeleton']=b64(E('skeleton/skeleton'));out['spider']=b64(E('spider/spider'))
egg=Image.open(f'{T}/items/spawn_egg.png').convert('RGBA');ov=Image.open(f'{T}/items/spawn_egg_overlay.png').convert('RGBA')
def tintc(im,c):
    im=im.copy();px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y];px[x,y]=(r*((c>>16)&255)//255,g*((c>>8)&255)//255,b*(c&255)//255,a)
    return im
for k,(a,b) in {'pig':(0xF0A5A2,0xDB635F),'cow':(0x443626,0xA1A1A1),'zombie':(0x00AFAF,0x799C65),'skeleton':(0xC1C1C1,0x494949),'spider':(0x342D27,0xA80E0E)}.items():
    e=tintc(egg,a);e.alpha_composite(tintc(ov,b));out['i_egg_'+k]=b64(e)
for n in ['furnace_front_off','furnace_front_on','furnace_side','furnace_top']: out[n]=b64(B(n))
fu=Image.open(f'{T}/gui/container/furnace.png').convert('RGBA')
out['gui_furnace']=b64(fu.crop((0,0,176,166)));out['fur_flame']=b64(fu.crop((176,0,190,14)));out['fur_arrow']=b64(fu.crop((176,14,200,31)))
out['torch']=b64(B('torch_on'));out['i_torch']=out['torch']
for n in ['iron_ingot','gold_ingot','iron_pickaxe','iron_axe','iron_shovel','iron_sword','diamond_pickaxe','diamond_axe','diamond_shovel','diamond_sword','porkchop_cooked','beef_cooked']:
    out['i_'+n]=b64(Image.open(f'{T}/items/{n}.png').convert('RGBA'))
out['enderman']=b64(E('enderman/enderman'));out['enderman_eyes']=b64(E('enderman/enderman_eyes'))
for n in ['ender_pearl','ender_eye']: out['i_'+n]=b64(Image.open(f'{T}/items/{n}.png').convert('RGBA'))
for n in ['endframe_top','endframe_side','end_stone','obsidian','stonebrick','stonebrick_mossy','stonebrick_cracked']: out[n]=b64(B(n))
ft=B('endframe_top');ft.alpha_composite(B('endframe_eye').crop((4,0,12,8)),(4,4));out['endframe_top_eye']=b64(ft)
out['end_portal']=b64(E('end_portal'));out['end_sky']=b64(Image.open(f'{T}/environment/end_sky.png').convert('RGBA'))
for n in ['netherrack','nether_brick','soul_sand','glowstone','quartz_ore','mob_spawner','dragon_egg']: out[n]=b64(B(n))
out['lava']=b64(B('lava_still'));out['nportal']=b64(B('portal'))
for n in ['blaze_rod','blaze_powder','flint_and_steel','fireball','quartz']: out['i_'+n]=b64(Image.open(f'{T}/items/{n}.png').convert('RGBA'))
out['blaze']=b64(E('blaze'));out['dragon']=b64(E('enderdragon/dragon'))
out['ach_toast']=b64(Image.open(f'{T}/gui/achievement/achievement_background.png').convert('RGBA').crop((96,202,256,234)))
for n in ['bed_head_top','bed_feet_top','bed_head_side','bed_feet_side','bed_head_end','bed_feet_end','farmland_dry']: out[n]=b64(B(n))
out['wool']=b64(B('wool_colored_white'))
for i in range(8): out['wheat%d'%i]=b64(B('wheat_stage_%d'%i))
for n,f in [('bed','bed'),('wheat','wheat'),('wheat_seeds','seeds_wheat'),('bread','bread'),('wood_hoe','wood_hoe'),('stone_hoe','stone_hoe'),('iron_hoe','iron_hoe'),('diamond_hoe','diamond_hoe'),('mutton_raw','mutton_raw'),('mutton_cooked','mutton_cooked')]:
    out['i_'+n]=b64(Image.open(f'{T}/items/{f}.png').convert('RGBA'))
out['sheep']=b64(E('sheep/sheep'));out['sheep_fur']=b64(E('sheep/sheep_fur'))
e=tintc(egg,0xE7E7E7);e.alpha_composite(tintc(ov,0xFFB5B5));out['i_egg_sheep']=b64(e)
# the entity: steve with the missing texture over it, features still faintly there
sv=E('steve').copy();px=sv.load()
for y in range(sv.height):
    for x in range(sv.width):
        r,g,b,a=px[x,y]
        if a==0: continue
        L=(0.3*r+0.59*g+0.11*b)/255
        v=.2+1.15*L if ((x+2)//4+(y+2)//4)%2==0 else -.12+.75*L
        v=max(0,min(1,v));px[x,y]=(int(248*v),0,int(248*v),a)
out['steve_missing']=b64(sv)
print('const TX=' + json.dumps(out) + ';')
