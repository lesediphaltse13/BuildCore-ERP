using BuildCore.Api.Data;
using BuildCore.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BuildCore.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MaterialsController : ControllerBase
{
    private readonly AppDbContext _context;
    public MaterialsController(AppDbContext context) { _context = context; }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Material>>> GetAll() => await _context.Materials.ToListAsync();

    [HttpGet("{id}")] public async Task<ActionResult<Material>> GetById(int id)
    {
        var item = await _context.Materials.FindAsync(id);
        return item == null ? NotFound() : Ok(item);
    }

    [HttpPost]
    public async Task<ActionResult<Material>> Create(Material item)
    {
        _context.Materials.Add(item);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = item.Id }, item);
    }

    [HttpPut("{id}")] public async Task<IActionResult> Update(int id, Material item)
    {
        if (id != item.Id) return BadRequest();
        _context.Entry(item).State = EntityState.Modified;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")] public async Task<IActionResult> Delete(int id)
    {
        var item = await _context.Materials.FindAsync(id);
        if (item == null) return NotFound();
        _context.Materials.Remove(item);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
