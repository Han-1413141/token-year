# 透明立绘制作

这 9 张图使用内置 ImageGen 的透明背景模式。每次只传对应的单张原图。生成结果保留 Alpha 通道，采用 WebP 分发。生图去底可能改变局部线条、五官、配饰和小字。原图与授权见[立绘说明](../public/portraits.LICENSE.txt)。白龙娘、蓝白长裙鲸鱼娘、Claude、Grok 和 MiMo 直接使用上游透明图，未重新生成。

## Gemini

Use case: background-extraction. Image 1 is the only edit target. Remove the plain white background ONLY from the supplied full-body Gemini anime illustration, including white voids between the strands of hair and between the arms, legs and tail. Deliver a high fidelity, genuine alpha-transparent PNG cutout with clean natural antialiasing for direct use on a very dark navy background. No white stroke, sticker border, matte, glow, shadow, scenery, solid color, or checkerboard pixels. Preserve every existing line, face, expression, iris colors, pose, hairstyle, tail, every outfit detail including white cloth, both boots, both floating four-point stars at their original positions. Preserve original long natural body proportions and illustration style exactly. Keep entire figure and two floating stars in frame with only a small transparent margin. Do not redraw or reinterpret, no changes to the character or pose. No text.

## Kimi 和 GLM

### Kimi

Use case: background-extraction. Image 1 is the exact existing illustration to cut out. Remove ONLY its white background, including the floor shadow and the empty white gaps between individual flowing hair strands and between the legs. Return the existing artwork isolated on genuine PNG alpha transparency. Preserve the original foreground pixels, proportions, placement, full figure from headdress to both shoe tips, pose, expression, eyes, linework and colors. Keep the silver-white hair, white clothing, white stockings, skin and highlights opaque. Keep every curl, navy skirt, crescent moon and prism hair ornament, rainbow, all letter K charms, hanging flute and musical details exactly as supplied. No redraw, reinterpretation, retouching, reframing, additions, new shadow, white fringe, border or checkerboard.

### GLM

Use case: background-extraction. Image 1 is the exact existing illustration to cut out. Remove ONLY the white background, including the floor shadow and all empty gaps between the fine strands of hair. Return the existing artwork isolated on genuine PNG alpha transparency. Preserve the original foreground pixels, proportions, placement, full figure from ear tips to both boot tips, pose, expression, eyes, linework and colors. Keep the white end of the tail, white dress, sleeves, boots, skin and highlights opaque. Keep every black hair strand, ears, mask, bells, tail, ribbons, book, Z emblems and the exact lettering “GLM Model” and “Z.AI” exactly as supplied. No redraw, reinterpretation, retouching, reframing, additions, new shadow, white fringe, border or checkerboard.

## 千问和混元

下方为两次调用共用的开头，之后以空格连接对应角色段落。

Use case: background-extraction. Image 1 is the actual edit target. Make an alpha-only cutout of this exact illustration. Remove only the white/off-white exterior background and any floor shadow to true RGBA transparency (alpha 0), including empty gaps between hair strands, arms, sleeves, garments, legs, and accessories. Decontaminate the thin antialiased edge to prevent white fringes. Keep the original foreground pixels, all white or pale parts of the subject opaque, scale, proportions, framing, linework, facial features, exact pose, colors, and tiny decorations unchanged. Retain the entire silhouette with a little clear space on every side, including both shoe tips. No redrawing, reinterpreting, restyling, refitting, cropping, new outlines, added text, matte, or checkerboard.

### 千问

Preserve this exact character's blue-violet hair, hat, braid, folding fan and spokes, white gloves, gold filigree, patterned robe, handbag and chain, all emblems, hanging tassels and both blue shoes.

### 混元

Preserve this exact character's black-to-pale-blue hair and flyaways, gold pin, turquoise earrings, trailing red scarf with fringes at far left, black cloak with fully opaque white fur trim, white skirt, abacus, penguin and round blue waist charm, and both black boots.

## 豆包和 MiniMax

两次调用共用的开头，之后以空格连接对应角色段落。

Use case: background-extraction. Image 1 is the actual edit target. Remove ONLY the white canvas background and its white edge fringe. Return the original artwork as a true transparent RGBA PNG. Keep exact original foreground pixels, original composition and proportions, face, expression, pose, fingers, fine hair strands, clothes including all whites, accessories, logos and lettering. Preserve the entire full-length figure with space above the head and below both complete shoe soles and toes. Clear the background inside silhouette gaps too. Clean anti-aliased alpha, no white halo, no checkerboard, no new shadow or outlines. Do not redraw, restyle, recolor, crop or add anything.

### 豆包

Keep the original blue-purple ponytail and hair loops, floating blue-yellow symbol with sparkles above the open hand, brown-haired mascot head held on the left, all SEED markings, badge, hanging recorder and clipboard, ribbons and asymmetric socks. Remove the floor shadow with the background.

### MiniMax

Keep the original white beret, orange curls, pointing hand, shell and its floating movie panel with glow at upper right, streamer, MINIMAX marks, badge, belt, furry microphone and recorder, bag and clapperboard, and both laced shoes.

## Mistral 和 Llama

两次调用共用的开头，之后以空格连接对应角色段落。

Use case: background-extraction. Image 1 is the exact edit target. Do a strict alpha cutout of this existing full-body illustration. Change ONLY the flat white background to genuine transparent alpha, including all empty gaps inside and around the silhouette. Keep all original foreground RGB, shapes, proportions, colors, line art, detailing, identity, face, exact expression, pose, and framing unchanged. Preserve all foreground whites opaque. Clean fine anti-aliased edges with no white matte or halo. Preserve the entire figure and all accessories, with a narrow clear margin all around, in the original tall portrait aspect. No cropping or redraw, no added background, checkerboard, outline, glow, ground, shadows, or text.

### Mistral

Keep the red hat and white feather to its very tip, both ears, loose orange-red hair strands, red-tipped curving tail, ornate white and red dress, keys, pixel M emblems, the complete baguette sword from tip to pommel, both gloved hands, white stockings, both red high heels including toes and soles.

### Llama

Keep both upright fluffy ears, loose pale curls, three small floating sleep circles at upper left, one closed eye and one lavender open eye, fingers rubbing the eye, infinity hair clip and matching blue emblems, pale hoodie and pom-poms, waist ribbons, fluffy tail, pale skirt with tiny llama pattern, socks, and both llama slippers including toes and soles. Hair, clothes and slippers are off-white foreground and must be fully opaque.
