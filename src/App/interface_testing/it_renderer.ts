import * as WebGL from "./../../WebGL/globals";
import { ITEngine } from "./it_engine";

type Int32 = number;

import Point2D = WebGL.Geometry.Base.Point2D;
import { simple } from "../../WebGL/Shaders/Fragment/Source/fragment_source";

export class ITRenderer extends WebGL.App.SimpleAppRenderer<ITEngine>{
  colour_shader: WebGL.Shader.MVPColourProgram;
  circle_shader: WebGL.Shader.MVPCircleOnlyProgram;
  diamond_shader: WebGL.Shader.MVPDiamondProgram;
  hexagon_shader: WebGL.Shader.MVPHexagonProgram;
  hexagonp_shader: WebGL.Shader.MVPHexagonPointyProgram;

  h_gradient_shader: WebGL.Shader.MVPHorizontalGradientProgram;
  v_gradient_shader: WebGL.Shader.MVPVerticalGradientProgram;
  hv_gradient_shader: WebGL.Shader.MVPHorizontalVerticalMixGradientProgram;

  circle_outline_shader: WebGL.Shader.MVPOutlineCircleProgram;

  simple_shader: WebGL.Shader.SimpleColourProgram;

  colours: WebGL.Colour.ColourRGBCollection;

  canvas_width: Int32;
  canvas_height: Int32;

  constructor(w: Int32, h: Int32){
    super(w, h);
    this.canvas_width = w;
    this.canvas_height = h;
    this.font_names.push("font16-Sheet.png");
    this.canvas2d_fonts.push({style: "", size: 25, alias: "test"});
    this.canvas2d_fonts.push({style: "serif", size: 20, alias: "f2"});
    this.colour_shader = new WebGL.Shader.MVPColourProgram();
    this.circle_shader = new WebGL.Shader.MVPCircleOnlyProgram();
    this.diamond_shader = new WebGL.Shader.MVPDiamondProgram();
    this.hexagon_shader = new WebGL.Shader.MVPHexagonProgram();
    this.hexagonp_shader = new WebGL.Shader.MVPHexagonPointyProgram();

    this.h_gradient_shader = new WebGL.Shader.MVPHorizontalGradientProgram();
    this.v_gradient_shader = new WebGL.Shader.MVPVerticalGradientProgram();
    this.hv_gradient_shader = new WebGL.Shader.MVPHorizontalVerticalMixGradientProgram();

    this.circle_outline_shader = new WebGL.Shader.MVPOutlineCircleProgram();

    this.simple_shader = new WebGL.Shader.SimpleColourProgram();

    this.colours = new WebGL.Colour.ColourRGBCollection();
    this.colours.addBaseColours();
  }

  render(engine: ITEngine){
    const test_font = this.fonts.getCanvasFont("test");
    this.text_drawer.setCustom2DFont(test_font!);
    engine.button.draw(this.orthographic, this.colour_shader, this.text_drawer);
    engine.toggle_button.draw(this.orthographic, this.colour_shader, this.text_drawer);

    for(let i = engine.windows.draw_order.length-1; i >= 0; i--){
      const id = engine.windows.draw_order[i];
      engine.windows.windows[id].draw(this.orthographic, this.colour_shader);
      if(id === 0){
        engine.vwindow.drawContent(this.orthographic, this.colour_shader);
      }
    }

    this.drawLinesFromPoints(engine.triangle.getDrawPoints());
    engine.triangle.drawPoints(this.orthographic, this.circle_shader);


    //test hexagon

    const hex_points = WebGL.Grid.Hexagon.Hexagon.getBasePoints(1);

    hex_points.push(hex_points[0].copy());
    const scaled_points = hex_points.map((p) => {
      return new Point2D(p.x*20 + 80, p.y*20 + 80);
    });


    const hex1 = new WebGL.Grid.Hexagon.Hexagon(1, 1, 0);
    const hex_pts = hex1.toPoints(0, 50);
    hex_pts.push(hex_pts[0]);

    //test diamond drawing
    this.diamond_shader.use();
    const model = WebGL.WebGL.rectangleModel(150, 150, 100, 100);

    this.diamond_shader.setColourFromColourRGB(WebGL.Colour.ColourUtils.pink());
    this.diamond_shader.setMvp(this.orthographic.multiplyCopy(model));
    WebGL.Shapes.Quad.drawRelative();

    
    this.hexagon_shader.use();
    this.hexagon_shader.setOrientation(WebGL.Grid.Hexagon.HexOrientationEnum.Pointy);
    let hm = WebGL.WebGL.rectangleModel(250, 250, 100, 100);
    this.hexagon_shader.setColourFromColourRGB(WebGL.Colour.ColourUtils.pink());
    this.hexagon_shader.setMvp(this.orthographic.multiplyCopy(hm));
    WebGL.Shapes.Quad.drawRelative();

    engine.hex_grid.drawOutlineWithLayout(this.orthographic, this.colour_shader, WebGL.Colour.ColourUtils.green(), 4);
    if(engine.hover_hex != undefined){
      engine.hex_grid.drawSolidHexWithLayout(this.orthographic, this.hexagon_shader, engine.hover_hex.x,
        engine.hover_hex.y, this.colours.getColour("pink")!
      );
    }

    engine.graph_test.draw(this.orthographic, this.colour_shader, this.circle_shader);
    
    //const test_font = this.fonts.getCanvasFont("test");
    if(test_font != undefined){
      this.text_drawer.setCustom2DFont(test_font);
      this.text_drawer.drawText(this.orthographic, 300, 300, "hi i'm off", this.colours.getColour("blue")!);
    }
    const f2 = this.fonts.getCanvasFont("f2");
    if(f2 != undefined){
      this.text_drawer.setCustom2DFont(f2);
      const trans = WebGL.Matrix.TransformationMatrix3x3.translate(100, 30);
      const scale = WebGL.Matrix.TransformationMatrix3x3.scale(1.3, 1.3);
      const mm = trans.multiplyCopy(scale);
      const mat = this.orthographic.multiplyCopy(mm);
      this.text_drawer.drawTextModel(mat, "bye", this.colours.getColour("red")!);
    }

    this.text_drawer.setFont(this.fonts.getFont("font16-Sheet.png")!);

    this.text_drawer.drawText(this.orthographic, 40, 500, "test", this.colours.getColour("red")!, 20);

    const trans = WebGL.Matrix.TransformationMatrix3x3.translate(200, 10);
    trans.rotate(1.5);
    const mat = this.orthographic.multiplyCopy(trans);
    this.text_drawer.drawTextModel(mat, "there", WebGL.Colour.ColourUtils.pink());

    engine.scroll_interface.draw(this.orthographic, this.colour_shader, this.colours.getColour("blue")!);
    engine.test_label.draw(this.orthographic, this.colour_shader, this.text_drawer);
  
    //test gradients
    const g_model = WebGL.WebGL.rectangleModel(150, 10, 100, 40);

    /*
    this.v_gradient_shader.use();
    this.v_gradient_shader.setColourLeftFromColourRGB(engine.colour_1);
    this.v_gradient_shader.setColourRightFromColourRGB(this.colours.getColour("blue")!);
    this.v_gradient_shader.setMvp(this.orthographic.multiplyCopy(g_model));

    WebGL.Shapes.Quad.drawRelative();*/

    engine.hue_strip.draw(this.orthographic, this.colour_shader, this.h_gradient_shader);

    engine.hori_slider.draw(this.orthographic, this.colour_shader);
    engine.vertical_slider.draw(this.orthographic, this.colour_shader);

    this.hv_gradient_shader.use();
    this.hv_gradient_shader.setColourLeftFromColourRGB(this.colours.getColour("white")!);
    this.hv_gradient_shader.setColourRightFromColourRGB(engine.colour_1);
    this.hv_gradient_shader.setColourYFromColourRGB(this.colours.getColour("black")!);
    this.hv_gradient_shader.setMvp(this.orthographic.multiplyCopy(g_model));
    WebGL.Shapes.Quad.drawRelative();

    const c_model = WebGL.WebGL.rectangleModel(300, 10, 30, 30);
    this.colour_shader.use();
    this.colour_shader.setMvp(this.orthographic.multiplyCopy(c_model));
    this.colour_shader.setColourFromColourRGB(engine.chosen_colour);



    WebGL.Shapes.Quad.drawRelative();

    engine.lumo_rect.draw(this.orthographic, this.hv_gradient_shader, this.circle_outline_shader);


    WebGL.WebGL.enableBlend();
    const circ_model = WebGL.WebGL.rectangleModel(40, 300, 100, 100);
    this.circle_outline_shader.use();
    this.circle_outline_shader.setCentre(0.5, 0.5);
    this.circle_outline_shader.setRadius(0.4);
    this.circle_outline_shader.setOutlineRadius(0.10);
    this.circle_outline_shader.setOutlineColour(0.5, 0.2, 0.3, 1.0);
    this.circle_outline_shader.setBackgroundColour(0.0,0.0,1.0,1.0);
    this.circle_outline_shader.setMvp(this.orthographic.multiplyCopy(circ_model));

    WebGL.Shapes.Quad.drawRelative();
    WebGL.WebGL.disableBlend();

    engine.colour_picker.draw(this.orthographic, 
      this.colour_shader, this.h_gradient_shader, 
      this.hv_gradient_shader, 
      this.circle_outline_shader
    );
  }

  drawLinesFromPoints(points: Point2D[]){
    this.colour_shader.use();
    for(let i = 1; i < points.length; i++){
      const p1 = points[i-1];
      const p2 = points[i];
      const model = WebGL.WebGL.lineModel(p1.x, p1.y, p2.x, p2.y, 3);
      this.colour_shader.setMvp(this.orthographic.multiplyCopy(model));
      this.colour_shader.setColourFromColourRGB(WebGL.Colour.ColourUtils.red());
      WebGL.Shapes.Quad.draw();
    }
  }
}